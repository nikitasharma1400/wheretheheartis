# ✈️ Window Seat — *where the heart is*

A dream-board for the places you haven't been yet. Pin destinations on an
interactive globe, drop one photo, sketch a future itinerary, keep pins
private or share them publicly — and let AI turn each pin into a short,
wistful mini travel story.

## Stack

- **Frontend:** React (Vite) + Mapbox GL JS
- **Backend:** FastAPI + SQLAlchemy
- **Database:** PostgreSQL (SQLite works out of the box for local dev, zero setup)
- **AI story generation:** Anthropic API

## Project structure

```
where-the-heart-is/
├── backend/
│   ├── app/
│   │   ├── main.py            # FastAPI app, CORS, static /uploads mount
│   │   ├── config.py          # env-driven settings
│   │   ├── database.py        # SQLAlchemy engine/session
│   │   ├── models.py          # User, Destination
│   │   ├── schemas.py         # Pydantic request/response models
│   │   ├── auth.py            # JWT auth helpers
│   │   └── routers/
│   │       ├── auth.py        # register / login / me
│   │       ├── destinations.py# CRUD + explore (public) feed
│   │       ├── uploads.py     # single photo upload
│   │       └── stories.py     # AI mini-story generation
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── api.js              # fetch wrapper for the backend
    │   ├── context/AuthContext.jsx
    │   └── components/
    │       ├── MapView.jsx     # Mapbox globe + pins
    │       ├── Navbar.jsx
    │       ├── DestinationForm.jsx
    │       ├── DestinationCard.jsx
    │       ├── StoryModal.jsx
    │       └── AuthModal.jsx
    ├── index.html
    ├── package.json
    └── .env.example
```

## 1. Backend setup

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# Fill in .env:
#   - DATABASE_URL   (leave as sqlite for zero-config, or point at Postgres)
#   - SECRET_KEY     (any random string)
#   - ANTHROPIC_API_KEY  (needed for the "generate story" feature)

uvicorn app.main:app --reload --port 8000
```

The API now runs at `http://localhost:8000` (interactive docs at `/docs`).

### Using real PostgreSQL

```bash
createdb windowseat
# in backend/.env:
DATABASE_URL=postgresql://<user>:<password>@localhost:5432/windowseat
```

Tables are created automatically on startup (`Base.metadata.create_all`).

## 2. Frontend setup

```bash
cd frontend
npm install

cp .env.example .env
# Fill in VITE_MAPBOX_TOKEN with a free public token from mapbox.com

npm run dev
```

Open `http://localhost:5173`. The Vite dev server proxies `/api` and
`/uploads` to the FastAPI backend on port 8000 (see `vite.config.js`).

## How it maps to the brief

| Feature | Where it lives |
|---|---|
| 🌍 Interactive map | `MapView.jsx` — Mapbox globe projection, click-to-pin |
| Add dream destinations | `DestinationForm.jsx` + `POST /destinations` |
| Upload one photo | `uploads.py` + the file input in `DestinationForm.jsx` |
| Future itinerary | `itinerary` / `target_date` fields on each destination |
| Private/Public mode | `is_public` toggle per pin; `/destinations/mine` vs `/destinations/explore` |
| AI mini travel story | `stories.py` (Anthropic API) + `StoryModal.jsx` |

## Notes / next steps if you keep building this

- Auth is intentionally minimal (JWT, no refresh tokens, no email verification)
  — fine for a portfolio piece, upgrade before any real users touch it.
- Photo uploads are stored on local disk under `backend/uploads/`; swap for
  S3 / Cloudinary before deploying anywhere ephemeral (e.g. most PaaS hosts
  wipe local disk on redeploy).
- The map style, marker colors, and "porthole" card design live in
  `frontend/src/index.css` if you want to push the visual identity further.
