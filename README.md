# University Resource Platform (Ethiopia) 🎓

A centralized, reliable digital hub for university students in Ethiopia to access academic materials.

## Features
- **University Hierarchy**: Structured by University -> Department -> Year -> Semester -> Course.
- **Resource Management**: Upload and download Lecture PDFs, Past Exams, Assignments, and Lab Sheets.
- **Search & Filter**: Find resources by university, course name, or file type.
- **Admin Panel**: Manage institutions and content efficiently.
- **Premium UI**: Modern, responsive design optimized for students.

## Tech Stack
- **Frontend**: Next.js 15 (App Router), Vanilla CSS Modules.
- **Backend**: FastAPI (Python 3.12).
- **Database**: PostgreSQL (SQLAlchemy ORM) - SQLite used for local dev.
- **Auth**: JWT (JSON Web Tokens).

## Getting Started

### Backend Setup
1. `cd backend`
2. `pip install -r requirements.txt`
3. `python seed.py` (Initialize database with AAU data)
4. `uvicorn app.main:app --reload`

### Frontend Setup
1. `cd frontend`
2. `npm install`
3. `npm run dev`

## Deployment Roadmap
- **Phase 1**: Local deployment & testing.
- **Phase 2**: Cloud storage (S3) for PDFs & PostgreSQL on RDS.
- **Phase 3**: Mobile App (Android) for offline access.
