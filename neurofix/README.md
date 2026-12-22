# NEUROFIX — BRAIN FRIEND (frontend, phase 1)
Open `index.html` in a browser. No Node or backend needed.
- `assets/neurofix-logo.webp` — official logo, used unmodified.
- `js/i18n.js` — dictionaries (en, hi, ta, bn, as). Add keys to all five languages.
- `js/data.js` — demo data + localStorage store.
- `js/config.js` — `NF_API` stubs: every backend integration point (login, register, medications, routine, location sharing, chat).
- `js/app.js` — views and interactions. `css/styles.css` — design.
Sign-in is simulated. Location uses the browser's geolocation only after consent, and shows this device's position, not a remote patient's, until a backend exists.
Phase 1 is done: login/register/forgot, role dashboards, 5-language switching, medication + routine CRUD, memory-games "coming soon" area, emergency, help, settings, consent-based tracker.
Not yet built: chatbot (Talk to AI is a Coming Soon page), important people, notifications, guidebook, caregiver memory/progress pages. Gallery uploads are limited to 2 MB per file because they are kept in localStorage.
Emergency alert: patient's SOS is stored in localStorage (key nf_alert) and shown to a caregiver session in the same browser. Real delivery = backend (NF_API.sendEmergencyAlert).
