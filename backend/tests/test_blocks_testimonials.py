"""Tests for new iteration-2 features: availability blocks and testimonials."""
import os
import uuid
from datetime import date, timedelta
from pathlib import Path

import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "").rstrip("/")
if not BASE_URL:
    for line in Path("/app/frontend/.env").read_text().splitlines():
        if line.startswith("REACT_APP_BACKEND_URL="):
            BASE_URL = line.split("=", 1)[1].strip().rstrip("/")

API = f"{BASE_URL}/api"
ADMIN_EMAIL = "admin@motionaxis.com"
ADMIN_PASSWORD = "MotionAxis@2025"


def _future_weekday(days_ahead=30):
    d = date.today() + timedelta(days=days_ahead)
    while d.weekday() == 6:
        d += timedelta(days=1)
    return d.isoformat()


@pytest.fixture(scope="module")
def s():
    return requests.Session()


@pytest.fixture(scope="module")
def auth_headers(s):
    r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['token']}"}


# ---------------- Blocks (availability management) ----------------
class TestBlocks:
    def test_blocks_require_auth(self, s):
        r = s.get(f"{API}/admin/blocks")
        assert r.status_code == 401
        r2 = s.post(f"{API}/admin/blocks", json={"date": "2030-01-01", "time": "all"})
        assert r2.status_code == 401

    def test_block_whole_day_flow(self, s, auth_headers):
        d = _future_weekday(45)
        # Create whole-day block
        r = s.post(f"{API}/admin/blocks", json={"date": d, "time": "all"}, headers=auth_headers)
        assert r.status_code == 200, r.text
        block = r.json()
        assert block["date"] == d
        assert block["time"] == "all"
        bid = block["id"]

        # Availability: day_blocked True, all slots unavailable
        r2 = s.get(f"{API}/availability", params={"date": d})
        assert r2.status_code == 200
        data = r2.json()
        assert data["day_blocked"] is True
        assert all(sl["available"] is False for sl in data["slots"])

        # Booking on blocked day -> 409
        r3 = s.post(f"{API}/bookings", json={
            "name": "TEST_Blocked", "email": "b@b.com", "phone": "1",
            "service_id": "neck-back-spine", "date": d, "time": "10:00",
        })
        assert r3.status_code == 409

        # GET list contains it
        r4 = s.get(f"{API}/admin/blocks", headers=auth_headers)
        assert r4.status_code == 200
        assert any(b["id"] == bid for b in r4.json())

        # Delete
        r5 = s.delete(f"{API}/admin/blocks/{bid}", headers=auth_headers)
        assert r5.status_code == 200

        # Availability restored
        r6 = s.get(f"{API}/availability", params={"date": d})
        assert r6.json()["day_blocked"] is False

    def test_block_single_slot_flow(self, s, auth_headers):
        d = _future_weekday(50)
        r = s.post(f"{API}/admin/blocks", json={"date": d, "time": "15:00"}, headers=auth_headers)
        assert r.status_code == 200
        bid = r.json()["id"]

        # Availability: day not blocked, 15:00 unavailable, others available
        data = s.get(f"{API}/availability", params={"date": d}).json()
        assert data["day_blocked"] is False
        slot_map = {sl["time"]: sl["available"] for sl in data["slots"]}
        assert slot_map["15:00"] is False
        assert slot_map["10:00"] is True

        # Booking that blocked slot -> 409
        r2 = s.post(f"{API}/bookings", json={
            "name": "TEST_BlockSlot", "email": "bs@b.com", "phone": "1",
            "service_id": "joint-sports", "date": d, "time": "15:00",
        })
        assert r2.status_code == 409

        # Non-blocked slot still bookable
        r3 = s.post(f"{API}/bookings", json={
            "name": "TEST_OK", "email": "ok@b.com", "phone": "1",
            "service_id": "joint-sports", "date": d, "time": "10:00",
        })
        assert r3.status_code == 200
        booking_id = r3.json()["id"]

        # Cleanup
        s.delete(f"{API}/admin/bookings/{booking_id}", headers=auth_headers)
        s.delete(f"{API}/admin/blocks/{bid}", headers=auth_headers)

    def test_block_idempotent(self, s, auth_headers):
        d = _future_weekday(55)
        r1 = s.post(f"{API}/admin/blocks", json={"date": d, "time": "11:00"}, headers=auth_headers)
        r2 = s.post(f"{API}/admin/blocks", json={"date": d, "time": "11:00"}, headers=auth_headers)
        assert r1.status_code == 200 and r2.status_code == 200
        assert r1.json()["id"] == r2.json()["id"]
        s.delete(f"{API}/admin/blocks/{r1.json()['id']}", headers=auth_headers)

    def test_delete_missing_block_404(self, s, auth_headers):
        r = s.delete(f"{API}/admin/blocks/{uuid.uuid4()}", headers=auth_headers)
        assert r.status_code == 404


# ---------------- Testimonials ----------------
class TestTestimonials:
    def test_testimonials_require_auth_for_write(self, s):
        r = s.post(f"{API}/admin/testimonials", json={"name": "x", "text": "y"})
        assert r.status_code == 401

    def test_public_get_open(self, s):
        r = s.get(f"{API}/testimonials")
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_create_get_delete_flow(self, s, auth_headers):
        payload = {"name": "TEST_Patient", "role": "TEST_Cond", "text": "TEST_amazing recovery", "rating": 4}
        # Endpoint now uses multipart Form (video optional)
        r = s.post(f"{API}/admin/testimonials", data=payload, headers=auth_headers)
        assert r.status_code == 200, r.text
        created = r.json()
        assert created["name"] == payload["name"]
        assert created["role"] == payload["role"]
        assert created["text"] == payload["text"]
        assert created["rating"] == 4
        tid = created["id"]

        # public GET must include it
        pub = s.get(f"{API}/testimonials").json()
        assert any(t["id"] == tid for t in pub)

        # delete
        r2 = s.delete(f"{API}/admin/testimonials/{tid}", headers=auth_headers)
        assert r2.status_code == 200

        # verify gone
        pub2 = s.get(f"{API}/testimonials").json()
        assert not any(t["id"] == tid for t in pub2)

    def test_delete_missing_testimonial_404(self, s, auth_headers):
        r = s.delete(f"{API}/admin/testimonials/{uuid.uuid4()}", headers=auth_headers)
        assert r.status_code == 404
