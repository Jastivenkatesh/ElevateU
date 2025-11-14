# RAG Learning Progress Tracker & Course Recommendation System

Services
- backend/ (Django REST + MongoDB + Clerk auth + RAG + Scheduler)
- frontend/ (Flask UI + Clerk Frontend)

Quick start
1) Create .env from .env.example and fill values
2) Python 3.10+ recommended
3) In two terminals, install and run backend and frontend

Backend
- cd backend
- python -m venv .venv && .venv/Scripts/activate (Windows)
- pip install -r requirements.txt
- python manage.py migrate
- python manage.py runserver 0.0.0.0:8000

Frontend
- cd frontend
- python -m venv .venv && .venv/Scripts/activate (Windows)
- pip install -r requirements.txt
- flask --app app run --host 0.0.0.0 --port 5000

Environment (.env)
- CLERK_JWKS_URL=
- CLERK_PUBLISHABLE_KEY=
- GOOGLE_GEMINI_API_KEY=
- MONGO_URI=mongodb://localhost:27017/rag_tracker
- EMAIL_HOST=smtp.gmail.com
- EMAIL_HOST_USER=
- EMAIL_HOST_PASSWORD=
- EMAIL_USE_TLS=true
- EMAIL_PORT=587
- REMINDER_HOUR=19
- FRONTEND_URL=http://localhost:5000
- BACKEND_URL=http://localhost:8000
