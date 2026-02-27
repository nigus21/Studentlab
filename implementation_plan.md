# Implementation Plan - University Resource Platform (Ethiopia)

## 1. Project Structure
```
/uni
  /backend
    /app
      /routers
      /models
      /schemas
      /utils
      main.py
      database.py
    /uploads
    requirements.txt
  /frontend
    (Next.js App)
```

## 2. Backend (FastAPI + PostgreSQL)
- Setup Database Models (SQLAlchemy)
- Implement Auth (JWT)
- CRUD for Universities, Departments, Courses
- File Upload/Download Logic (Local storage initially)
- Admin Panel Endpoints

## 3. Frontend (Next.js + Vanilla CSS/Modules)
- Theme setup (Premium aesthetics, Ethiopian academic vibes)
- Authentication (Login/Register)
- Hierarchy Selection (Onboarding)
- Dashboard (Course overview)
- Course Page (File list)
- Admin Dashboard (Hierarchy management, File upload)

## 4. Specific Features
- Search (Course/File names)
- Download tracking (Analytics)
- PDF Preview/View

## 5. Deployment & Security
- Rate limiting
- Admin-only routes
- File type validation
