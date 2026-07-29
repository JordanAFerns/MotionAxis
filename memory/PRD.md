# Motion Axis Physio — PRD

## Problem Statement
Award-worthy website for physiotherapist Dr. Ninoshka Masceranhas, BPT (clinic: "Motion Axis Physio"). Core requirement: move ALL bookings from Instagram DMs to the website itself.

## Brand / Design
- Deep navy (#0A1226) + gold (#C9A24B), Cormorant Garamond (serif) + Manrope (sans).
- Motion: framer-motion scroll reveals + masked hero reveal, Lenis smooth scroll, editorial marquee, parallax hero.

## Architecture
- Backend: FastAPI + MongoDB (motor). JWT Bearer admin auth (bcrypt). Routes under /api.
- Frontend: React (CRA/CRACO), react-router, framer-motion, lenis, react-fast-marquee, shadcn/ui.

## Personas
- Patient: books an appointment online (service -> date/time -> details).
- Clinic/Dr. Ninoshka (admin): manages bookings & messages via /admin dashboard.

## Implemented (Dec 2025)
- Public site: kinetic hero, marquee, numbered approach/manifesto, services (Who We Help), targeted pain-relief, About Dr., testimonials, contact form.
- Booking: 3-step flow with shadcn Calendar + live slot availability; double-book prevention (409).
- Admin: JWT login (/admin/login), dashboard with stats, booking status management (confirm/complete/cancel/delete), messages tab.
- Backend endpoints: /api/services, /api/availability, /api/bookings, /api/contact, /api/auth/login, /api/auth/me, /api/admin/{bookings,contacts,stats}.
- Tested: 100% backend (pytest) + 100% frontend (e2e).

## Credentials
- Admin: admin@motionaxis.com / MotionAxis@2025 (see /app/memory/test_credentials.md)

## Backlog / Next
- P1: Email/SMS booking confirmations (Resend/Twilio); Google Calendar sync for the clinic.
- P1: Real clinic address/phone/hours + Google Maps embed; real patient photos & testimonials.
- P2: Rate limiting / brute-force lockout on admin login; reschedule/cancel links for patients.
- P2: Configurable working hours & per-service durations in admin.
