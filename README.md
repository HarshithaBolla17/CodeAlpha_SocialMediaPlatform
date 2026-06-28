# LoopSpace

A full-stack social media platform — React + Node/Express + MongoDB, dark premium UI.

Features: register/login (JWT), edit profile (photo/bio/username), home feed, create/edit/delete posts with image upload, likes, comments, follow/unfollow, public profiles, 24h stories, user search.

## Folder structure

```
loopspace/
├── backend/        Express API, MongoDB models, JWT auth, file uploads
└── frontend/       React app (CRA), dark theme UI
```

## Requirements

- Node.js 18+
- MongoDB running locally (or a MongoDB Atlas connection string)

## Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env   # edit if your Mongo URI / port differ
npm run dev             # starts on http://localhost:5000
```

`.env` variables:
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/loopspace
JWT_SECRET=change_this_secret
CLIENT_URL=http://localhost:3000
```

### 2. Frontend

In a new terminal:

```bash
cd frontend
npm install
cp .env.example .env   # REACT_APP_API_URL=http://localhost:5000
npm start                # opens http://localhost:3000
```

That's it — register a new account at `http://localhost:3000/register` and start posting.

## Notes

- Uploaded images are stored on disk under `backend/uploads/` and served statically at `/uploads/...`.
- Stories auto-expire after 24 hours (MongoDB TTL index).
- JWT tokens are stored in `localStorage` and last 30 days.
- If you don't follow anyone yet, the home feed shows recent posts from everyone (discovery mode) instead of being empty.

## Tech stack

- **Frontend:** React 18, React Router 6, Axios, plain CSS (no UI framework)
- **Backend:** Node.js, Express, Mongoose, JWT, bcryptjs, Multer
- **Database:** MongoDB
