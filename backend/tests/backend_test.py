"""Motion Axis Physio backend API tests."""
import os
import uuid
from datetime import date, timedelta

import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "").rstrip("/")
if not BASE_URL:
    # fall back to frontend .env
    from pathlib import Path
    for line in Path("/app/frontend/.env").read_text().splitlines():
        if line.startswith("REACT_APP_BACKEND_URL="):
            BASE_URL = line.split("=", 1)[1].strip().rstrip("/")

API = f"{BASE_URL}/api"
ADMIN_EMAIL = "admin@motionaxis.com"
ADMIN_PASSWORD = "MotionAxis@2025"


def _future_weekday(days_ahead=7):
    d = date.today() + timedelta(days=days_ahead)
    while d.weekday() == 6:  # skip Sunday
        d += timedelta(days=1)
    return d.isoformat()


@pytest.fixture(scope="session")
def s():
    return requests.Session()


@pytest.fixture(scope="session")
def token(s):
    r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, r.text
    data = r.json()
    assert "token" in data and "user" in data
    assert data["user"]["email"] == ADMIN_EMAIL
    assert data["user"]["role"] == "admin"
    return data["token"]


@pytest.fixture(scope="session")
def auth_headers(token):
    return {"Authorization": f"Bearer {token}"}


# ---------------- Services ----------------
class TestServices:
    def test_services_returns_six(self, s):
        r = s.get(f"{API}/services")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list) and len(data) == 6
        for svc in data:
            assert set(["id", "name", "desc", "icon"]).issubset(svc.keys())


# ---------------- Availability ----------------
class TestAvailability:
    def test_availability_returns_nine_slots(self, s):
        d = _future_weekday(10)
        r = s.get(f"{API}/availability", params={"date": d})
        assert r.status_code == 200
        data = r.json()
        assert data["date"] == d
        assert len(data["slots"]) == 9
        assert all("time" in x and "available" in x for x in data["slots"])
        assert "13:00" not in [x["time"] for x in data["slots"]]


# ---------------- Bookings ----------------
class TestBookings:
    def test_create_and_conflict(self, s, auth_headers):
        d = _future_weekday(12)
        payload = {
            "name": "TEST_Booker",
            "email": f"test_{uuid.uuid4().hex[:8]}@example.com",
            "phone": "9999999999",
            "service_id": "neck-back-spine",
            "date": d,
            "time": "10:00",
            "notes": "test",
        }
        r = s.post(f"{API}/bookings", json=payload)
        assert r.status_code == 200, r.text
        booking = r.json()
        assert booking["service_name"] == "Neck, Back & Spine Care"
        assert booking["status"] == "pending"
        booking_id = booking["id"]

        # Availability should mark that slot taken
        r2 = s.get(f"{API}/availability", params={"date": d})
        slots = {x["time"]: x["available"] for x in r2.json()["slots"]}
        assert slots["10:00"] is False

        # Duplicate booking -> 409
        r3 = s.post(f"{API}/bookings", json=payload)
        assert r3.status_code == 409

        # Cleanup via admin delete
        s.delete(f"{API}/admin/bookings/{booking_id}", headers=auth_headers)

    def test_invalid_time_slot(self, s):
        d = _future_weekday(15)
        r = s.post(f"{API}/bookings", json={
            "name": "TEST_X", "email": "x@x.com", "phone": "1", "service_id": "neck-back-spine",
            "date": d, "time": "13:00",
        })
        assert r.status_code == 400


# ---------------- Contact ----------------
class TestContact:
    def test_contact_persists(self, s, auth_headers):
        msg = f"TEST_msg_{uuid.uuid4().hex[:6]}"
        r = s.post(f"{API}/contact", json={
            "name": "TEST_Contact", "email": "c@c.com", "message": msg
        })
        assert r.status_code == 200
        assert r.json()["message"] == msg

        # verify via admin
        r2 = s.get(f"{API}/admin/contacts", headers=auth_headers)
        assert r2.status_code == 200
        assert any(c["message"] == msg for c in r2.json())


# ---------------- Auth ----------------
class TestAuth:
    def test_login_wrong_password(self, s):
        r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": "wrong"})
        assert r.status_code == 401

    def test_me_without_token(self, s):
        r = s.get(f"{API}/auth/me")
        assert r.status_code == 401

    def test_me_with_token(self, s, auth_headers):
        r = s.get(f"{API}/auth/me", headers=auth_headers)
        assert r.status_code == 200
        assert r.json()["email"] == ADMIN_EMAIL
        assert r.json()["role"] == "admin"


# ---------------- Admin ----------------
class TestAdmin:
    def test_admin_endpoints_require_auth(self, s):
        for path in ["/admin/bookings", "/admin/contacts", "/admin/stats"]:
            r = s.get(f"{API}{path}")
            assert r.status_code == 401, f"{path} did not 401"

    def test_stats_shape(self, s, auth_headers):
        r = s.get(f"{API}/admin/stats", headers=auth_headers)
        assert r.status_code == 200
        keys = {"total", "pending", "confirmed", "completed", "today", "contacts"}
        assert keys.issubset(r.json().keys())

    def test_patch_status_flow(self, s, auth_headers):
        d = _future_weekday(20)
        r = s.post(f"{API}/bookings", json={
            "name": "TEST_Patch", "email": "p@p.com", "phone": "1",
            "service_id": "joint-sports", "date": d, "time": "11:00",
        })
        assert r.status_code == 200
        bid = r.json()["id"]

        # patch to confirmed
        r2 = s.patch(f"{API}/admin/bookings/{bid}", json={"status": "confirmed"}, headers=auth_headers)
        assert r2.status_code == 200
        assert r2.json()["status"] == "confirmed"

        # invalid status
        r3 = s.patch(f"{API}/admin/bookings/{bid}", json={"status": "bogus"}, headers=auth_headers)
        assert r3.status_code == 400

        # delete
        r4 = s.delete(f"{API}/admin/bookings/{bid}", headers=auth_headers)
        assert r4.status_code == 200
        # verify gone
        r5 = s.patch(f"{API}/admin/bookings/{bid}", json={"status": "confirmed"}, headers=auth_headers)
        assert r5.status_code == 404
