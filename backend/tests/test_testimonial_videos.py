"""Tests for testimonial video (GridFS) upload/stream/delete flow."""
import os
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
SAMPLE = "/app/sample_reel.mp4"


@pytest.fixture(scope="module")
def s():
    return requests.Session()


@pytest.fixture(scope="module")
def auth_headers(s):
    r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['token']}"}


class TestTestimonialVideo:
    def test_upload_requires_auth(self, s):
        with open(SAMPLE, "rb") as f:
            r = s.post(
                f"{API}/admin/testimonials",
                data={"name": "X", "text": "y", "rating": 5},
                files={"video": ("reel.mp4", f, "video/mp4")},
            )
        assert r.status_code == 401

    def test_reject_non_video(self, s, auth_headers):
        r = s.post(
            f"{API}/admin/testimonials",
            data={"name": "TEST_NonVideo", "rating": 5},
            files={"video": ("not.txt", b"hello world", "text/plain")},
            headers=auth_headers,
        )
        assert r.status_code == 400, r.text

    def test_full_video_flow(self, s, auth_headers):
        # Upload
        with open(SAMPLE, "rb") as f:
            r = s.post(
                f"{API}/admin/testimonials",
                data={
                    "name": "TEST_Reel_Patient",
                    "role": "TEST_Recovery",
                    "text": "TEST_amazing",
                    "rating": 5,
                },
                files={"video": ("sample_reel.mp4", f, "video/mp4")},
                headers=auth_headers,
            )
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["name"] == "TEST_Reel_Patient"
        assert data.get("video_id"), "video_id missing"
        assert (data.get("video_type") or "").startswith("video/")
        tid = data["id"]

        try:
            # Public list contains video_url
            pub = s.get(f"{API}/testimonials")
            assert pub.status_code == 200
            item = next((t for t in pub.json() if t["id"] == tid), None)
            assert item is not None
            assert item["video_url"] == f"/api/testimonials/{tid}/video"

            # Full stream
            full = s.get(f"{API}/testimonials/{tid}/video")
            assert full.status_code == 200
            assert full.headers.get("content-type", "").startswith("video/")
            assert len(full.content) > 100_000  # ~1MB sample

            # Range request -> 206
            rng = s.get(
                f"{API}/testimonials/{tid}/video",
                headers={"Range": "bytes=0-99"},
            )
            assert rng.status_code == 206, rng.status_code
            assert "content-range" in {k.lower() for k in rng.headers.keys()}
            assert rng.headers.get("Accept-Ranges", "").lower() == "bytes"
            assert len(rng.content) == 100
        finally:
            # Delete
            d = s.delete(f"{API}/admin/testimonials/{tid}", headers=auth_headers)
            assert d.status_code == 200

        # After delete: video 404
        gone = s.get(f"{API}/testimonials/{tid}/video")
        assert gone.status_code == 404
