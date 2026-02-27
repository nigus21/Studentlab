from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File as FastAPIFile, Form, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from typing import List, Optional
import os
import shutil
from datetime import datetime
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

def send_verification_email_task(user_email: str, verify_url: str, smtp_conf: dict):
    if not all([smtp_conf.get("smtp_host"), smtp_conf.get("smtp_port"), smtp_conf.get("smtp_email"), smtp_conf.get("smtp_password")]):
        print("SMTP config missing. Email not sent.")
        return
    try:
        port = int(smtp_conf["smtp_port"])
        msg = MIMEMultipart()
        sender_name = smtp_conf.get("smtp_sender_name") or "EthioExamHub"
        msg['From'] = f"{sender_name} <{smtp_conf['smtp_email']}>"
        msg['To'] = user_email
        msg['Subject'] = "Verify Your Account - EthioExamHub"

        body = f"Welcome to EthioExamHub!\n\nPlease click the link below to verify your account:\n{verify_url}\n\nThank you,\nThe EthioExamHub Team"
        msg.attach(MIMEText(body, 'plain'))

        encryption = (smtp_conf.get("smtp_encryption") or "").lower()
        if encryption == 'ssl':
            server = smtplib.SMTP_SSL(smtp_conf["smtp_host"], port)
        else:
            server = smtplib.SMTP(smtp_conf["smtp_host"], port)
            if encryption == 'tls':
                server.starttls()

        server.login(smtp_conf["smtp_email"], smtp_conf["smtp_password"])
        server.send_message(msg)
        server.quit()
        print(f"SMTP Verification email successfully sent to {user_email}")
    except Exception as e:
        print(f"Failed to send email to {user_email}: {str(e)}")


from . import models, schemas, auth, database
from .database import engine, get_db
from .ai_processor import process_exam_file_task

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

def get_current_user(db: Session = Depends(get_db), token: str = Depends(oauth2_scheme)):
    from jose import jwt, JWTError
    try:
        payload = jwt.decode(token, auth.SECRET_KEY, algorithms=[auth.ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise HTTPException(status_code=401, detail="Invalid token")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = db.query(models.User).filter(models.User.email == email).first()
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user

def admin_only(current_user: models.User = Depends(get_current_user)):
    if current_user.role != models.UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Ethiopian National Exam Resource Platform API")

# Setup CORS from environment variables
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

@app.get("/")
def read_root():
    return {"message": "Welcome to the Ethiopian Student Exam Resource Platform API"}

# Auth Endpoints
@app.post("/register", response_model=schemas.UserResponse)
def register(user: schemas.UserCreate, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Check if verification is enabled
    v_setting = db.query(models.SystemSettings).filter(models.SystemSettings.key == "email_verification").first()
    v_enabled = v_setting.value.lower() == "true" if v_setting else False
    
    hashed_password = auth.get_password_hash(user.password)
    v_token = os.urandom(16).hex() if v_enabled else None
    
    new_user = models.User(
        name=user.name,
        email=user.email,
        password_hash=hashed_password,
        university_id=user.university_id,
        department_id=user.department_id,
        year=user.year,
        semester=user.semester,
        role=user.role,
        is_verified=1 if not v_enabled else 0,
        verification_token=v_token
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    if v_enabled:
        frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000").rstrip("/")
        verify_url = f"{frontend_url}/verify-email?token={v_token}"
        print(f"\n--- VERIFICATION EMAIL ---")
        print(f"To: {user.email}")
        print(f"Link: {verify_url}")
        print(f"--------------------------\n")
        
        # Dispatch Real Email Task
        smtp_keys = ["smtp_host", "smtp_port", "smtp_email", "smtp_password", "smtp_encryption", "smtp_sender_name"]
        smtp_conf = {}
        for k in smtp_keys:
            setting = db.query(models.SystemSettings).filter(models.SystemSettings.key == k).first()
            if setting:
                smtp_conf[k] = setting.value
        
        background_tasks.add_task(send_verification_email_task, user.email, verify_url, smtp_conf)
        
    return new_user

@app.get("/auth/verify/{token}")
def verify_email(token: str, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.verification_token == token).first()
    if not user:
        raise HTTPException(status_code=400, detail="Invalid or expired token")
    
    user.is_verified = 1
    user.verification_token = None
    db.commit()
    return {"message": "Email verified successfully. You can now login."}

@app.get("/auth/verify")
def verify_email_query(token: str, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.verification_token == token).first()
    if not user:
        raise HTTPException(status_code=400, detail="Invalid or expired token")
    
    user.is_verified = 1
    user.verification_token = None
    db.commit()
    return {"message": "Email verified successfully. You can now login."}

@app.put("/auth/complete-profile/{user_id}", response_model=schemas.UserResponse)
def complete_profile(user_id: int, user_data: schemas.UserUpdate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    update_data = user_data.dict(exclude_unset=True)
    for key, value in update_data.items():
        if key in ["university_id", "department_id", "year", "semester"]:
            setattr(db_user, key, value)
    
    db.commit()
    db.refresh(db_user)
    return db_user

@app.get("/auth/me", response_model=schemas.UserResponse)
def get_current_user_profile(current_user: models.User = Depends(get_current_user)):
    return current_user

@app.post("/login", response_model=schemas.Token)
def login(form_data: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.email).first()
    if not user or not auth.verify_password(form_data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    
    email_verification_setting = db.query(models.SystemSettings).filter(models.SystemSettings.key == "email_verification").first()
    if email_verification_setting and email_verification_setting.value == "true":
        if user.is_verified == 0 and user.role != "admin":
            raise HTTPException(status_code=403, detail="Please verify your email before logging in.")
    
    access_token = auth.create_access_token(data={"sub": user.email, "role": user.role, "user_id": user.id})
    return {"access_token": access_token, "token_type": "bearer", "user_id": user.id}

# --- National Exam Endpoints ---

@app.get("/categories", response_model=List[schemas.CategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    return db.query(models.Category).all()

@app.post("/categories", response_model=schemas.CategoryResponse)
def create_category(cat: schemas.CategoryCreate, db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    db_cat = models.Category(name=cat.name, description=cat.description)
    db.add(db_cat)
    db.commit()
    db.refresh(db_cat)
    return db_cat

@app.put("/categories/{cat_id}", response_model=schemas.CategoryResponse)
def update_category(cat_id: int, cat: schemas.CategoryCreate, db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    db_cat = db.query(models.Category).filter(models.Category.id == cat_id).first()
    if not db_cat:
        raise HTTPException(status_code=404, detail="Category not found")
    db_cat.name = cat.name
    db_cat.description = cat.description
    db.commit()
    db.refresh(db_cat)
    return db_cat

@app.delete("/categories/{cat_id}")
def delete_category(cat_id: int, db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    cat = db.query(models.Category).filter(models.Category.id == cat_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    db.delete(cat)
    db.commit()
    return {"message": "Category deleted"}

@app.get("/categories/{cat_id}/exam-types", response_model=List[schemas.ExamTypeResponse])
def get_exam_types(cat_id: int, db: Session = Depends(get_db)):
    return db.query(models.ExamType).filter(models.ExamType.category_id == cat_id).all()

@app.post("/exam-types", response_model=schemas.ExamTypeResponse)
def create_exam_type(ext: schemas.ExamTypeCreate, db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    db_ext = models.ExamType(name=ext.name, category_id=ext.category_id)
    db.add(db_ext)
    db.commit()
    db.refresh(db_ext)
    return db_ext

@app.put("/exam-types/{et_id}", response_model=schemas.ExamTypeResponse)
def update_exam_type(et_id: int, ext: schemas.ExamTypeCreate, db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    db_ext = db.query(models.ExamType).filter(models.ExamType.id == et_id).first()
    if not db_ext:
        raise HTTPException(status_code=404, detail="Exam Type not found")
    db_ext.name = ext.name
    db_ext.category_id = ext.category_id
    db.commit()
    db.refresh(db_ext)
    return db_ext

@app.delete("/exam-types/{et_id}")
def delete_exam_type(et_id: int, db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    et = db.query(models.ExamType).filter(models.ExamType.id == et_id).first()
    if not et:
        raise HTTPException(status_code=404, detail="Exam Type not found")
    db.delete(et)
    db.commit()
    return {"message": "Exam Type deleted"}

@app.get("/exam-types/{et_id}/years", response_model=List[schemas.ExamYearResponse])
def get_exam_years(et_id: int, db: Session = Depends(get_db)):
    return db.query(models.ExamYear).filter(models.ExamYear.exam_type_id == et_id).all()

@app.post("/years", response_model=schemas.ExamYearResponse)
def create_year(yr: schemas.ExamYearCreate, db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    db_yr = models.ExamYear(year=yr.year, exam_type_id=yr.exam_type_id)
    db.add(db_yr)
    db.commit()
    db.refresh(db_yr)
    return db_yr

@app.delete("/years/{yr_id}")
def delete_year(yr_id: int, db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    yr = db.query(models.ExamYear).filter(models.ExamYear.id == yr_id).first()
    if not yr:
        raise HTTPException(status_code=404, detail="Year not found")
    db.delete(yr)
    db.commit()
    return {"message": "Year deleted"}

@app.get("/files", response_model=List[schemas.FileResponse])
def get_files(
    category_id: Optional[int] = None,
    department_id: Optional[int] = None,
    year: Optional[str] = None,
    db: Session = Depends(get_db)):
    
    query = db.query(models.File)
    if category_id:
        query = query.filter(models.File.category_id == category_id)
    if department_id:
        query = query.filter((models.File.department_id == department_id) | (models.File.department_id == None))
    if year:
        query = query.filter(models.File.year == year)
        
    return query.all()

@app.post("/files/upload", response_model=schemas.FileResponse)
async def upload_file(
    background_tasks: BackgroundTasks,
    title: str = Form(...),
    description: str = Form(None),
    file_type: str = Form("exam"),
    duration_minutes: int = Form(120),
    category_id: Optional[int] = Form(None),
    department_id: Optional[int] = Form(None),
    year: str = Form(None),
    file: UploadFile = FastAPIFile(...),
    user_id: int = Form(...),
    db: Session = Depends(get_db),
    admin: models.User = Depends(admin_only)
):
    valid_extensions = ('.pdf', '.jpg', '.jpeg', '.png')
    if not file.filename.lower().endswith(valid_extensions):
        raise HTTPException(status_code=400, detail="Only PDF, JPG, and PNG files are allowed")

    file_filename = f"{datetime.now().timestamp()}_{file.filename}"
    file_path = os.path.join(UPLOAD_DIR, file_filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    new_file = models.File(
        year_id=None, # Legacy field, can remain None
        category_id=category_id,
        department_id=department_id,
        year=year,
        title=title,
        description=description,
        file_url=file_path.replace(os.sep, '/'),
        file_type=file_type,
        duration_minutes=duration_minutes,
        uploaded_by=user_id,
        view_count=0
    )
    db.add(new_file)
    db.commit()
    db.refresh(new_file)
    
    # Trigger AI processing in the background
    background_tasks.add_task(process_exam_file_task, new_file.id, file_path, db)
    
    return new_file

@app.post("/files/{file_id}/view")
def track_view(file_id: int, db: Session = Depends(get_db)):
    db_file = db.query(models.File).filter(models.File.id == file_id).first()
    if not db_file:
        raise HTTPException(status_code=404, detail="File not found")
    
    db_file.view_count += 1
    db.commit()
    return {"message": "View tracked", "count": db_file.view_count}

@app.get("/files/{file_id}", response_model=schemas.FileResponse)
def get_file(file_id: int, db: Session = Depends(get_db)):
    file = db.query(models.File).filter(models.File.id == file_id).first()
    if not file:
        raise HTTPException(status_code=404, detail="File not found")
    return file

@app.get("/files/{file_id}/questions", response_model=List[schemas.QuestionResponse])
def get_file_questions(file_id: int, db: Session = Depends(get_db)):
    questions = db.query(models.Question).filter(models.Question.file_id == file_id).all()
    return questions

# --- Exam Attempt Endpoints ---

@app.post("/attempts/start", response_model=schemas.ExamAttemptResponse)
def start_exam_attempt(file_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    file = db.query(models.File).filter(models.File.id == file_id).first()
    if not file:
        raise HTTPException(status_code=404, detail="File not found")
        
    # Check if a pending attempt exists
    existing_attempt = db.query(models.ExamAttempt).filter(
        models.ExamAttempt.user_id == current_user.id,
        models.ExamAttempt.file_id == file_id,
        models.ExamAttempt.status == "in_progress"
    ).first()
    
    if existing_attempt:
        return existing_attempt
        
    # Create new attempt
    new_attempt = models.ExamAttempt(
        user_id=current_user.id,
        file_id=file_id,
        time_remaining=file.duration_minutes * 60,
    )
    db.add(new_attempt)
    db.commit()
    db.refresh(new_attempt)
    return new_attempt

@app.put("/attempts/{attempt_id}/progress", response_model=schemas.ExamAttemptResponse)
def update_exam_progress(attempt_id: int, prog: schemas.ExamAttemptUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    attempt = db.query(models.ExamAttempt).filter(
        models.ExamAttempt.id == attempt_id, 
        models.ExamAttempt.user_id == current_user.id
    ).first()
    
    if not attempt:
        raise HTTPException(status_code=404, detail="Attempt not found")
        
    if prog.time_remaining != None: attempt.time_remaining = prog.time_remaining
    if prog.current_question_index != None: attempt.current_question_index = prog.current_question_index
    if prog.answers: attempt.answers = prog.answers
    if prog.marked_review: attempt.marked_review = prog.marked_review
    
    db.commit()
    db.refresh(attempt)
    return attempt

@app.post("/attempts/{attempt_id}/submit", response_model=schemas.ExamAttemptResponse)
def submit_exam_attempt(attempt_id: int, prog: schemas.ExamAttemptUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    attempt = db.query(models.ExamAttempt).filter(
        models.ExamAttempt.id == attempt_id, 
        models.ExamAttempt.user_id == current_user.id
    ).first()
    
    if not attempt:
        raise HTTPException(status_code=404, detail="Attempt not found")
        
    if attempt.status == "completed":
        raise HTTPException(status_code=400, detail="Attempt already submitted")
        
    # Optional final state save before submission
    if prog.answers: attempt.answers = prog.answers
    if prog.time_remaining != None: attempt.time_remaining = prog.time_remaining
    if prog.current_question_index != None: attempt.current_question_index = prog.current_question_index
    if prog.marked_review: attempt.marked_review = prog.marked_review
    
    attempt.status = "completed"
    attempt.end_time = datetime.utcnow()
    
    # Calculate score
    import json
    try:
        answers_dict = json.loads(attempt.answers)
    except:
        answers_dict = {}
        
    questions = db.query(models.Question).filter(models.Question.file_id == attempt.file_id).all()
    correct_count = 0
    for i, q in enumerate(questions):
        # The answers dictionary likely maps the question index as string to the letter
        if str(i) in answers_dict and answers_dict[str(i)] == q.correct_option:
            correct_count += 1
            
    attempt.score = correct_count
    
    db.commit()
    db.refresh(attempt)
    return attempt

@app.get("/my-attempts", response_model=List[schemas.ExamAttemptResponse])
def get_user_attempts(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.ExamAttempt).filter(models.ExamAttempt.user_id == current_user.id).order_by(models.ExamAttempt.start_time.desc()).all()


# --- Profiling Endpoints (Keep for dashboard info) ---
@app.get("/universities", response_model=List[schemas.UniversityResponse])
def get_universities(db: Session = Depends(get_db)):
    return db.query(models.University).all()

@app.get("/universities/{univ_id}/departments", response_model=List[schemas.DepartmentResponse])
def get_univ_departments(univ_id: int, db: Session = Depends(get_db)):
    return db.query(models.Department).filter(models.Department.university_id == univ_id).all()

@app.get("/departments", response_model=List[schemas.DepartmentResponse])
def get_global_departments(db: Session = Depends(get_db)):
    return db.query(models.Department).filter(models.Department.university_id == None).all()

@app.post("/departments", response_model=schemas.DepartmentResponse)
def create_global_department(dept: schemas.DepartmentCreate, db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    db_dept = models.Department(name=dept.name, university_id=dept.university_id)
    db.add(db_dept)
    db.commit()
    db.refresh(db_dept)
    return db_dept

@app.delete("/departments/{dept_id}")
def delete_department(dept_id: int, db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    dept = db.query(models.Department).filter(models.Department.id == dept_id).first()
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found")
    db.delete(dept)
    db.commit()
    return {"message": "Department deleted"}

# --- Admin Area ---

@app.get("/admin/users")
def admin_get_users(db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    users = db.query(models.User).all()
    result = []
    for user in users:
        u_dict = {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role,
            "is_verified": user.is_verified,
            "is_active": user.is_active,
            "university": user.university.name if user.university else "N/A",
            "department": user.department.name if user.department else "N/A",
            "year": user.year,
            "semester": user.semester,
            "created_at": user.created_at
        }
        result.append(u_dict)
    return result

@app.post("/admin/users", response_model=schemas.UserResponse)
def admin_create_user(user: schemas.UserCreate, db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = auth.get_password_hash(user.password)
    new_user = models.User(
        name=user.name,
        email=user.email,
        password_hash=hashed_password,
        university_id=user.university_id,
        department_id=user.department_id,
        year=user.year,
        semester=user.semester,
        role=user.role,
        is_verified=1 # Admin created users are verified by default
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.put("/admin/users/{user_id}", response_model=schemas.UserResponse)
def admin_update_user(user_id: int, user_data: schemas.UserUpdate, db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    update_data = user_data.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_user, key, value)
    
    db.commit()
    db.refresh(db_user)
    return db_user

@app.get("/admin/files", response_model=List[schemas.FileResponse])
def admin_get_all_files(db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    return db.query(models.File).order_by(models.File.upload_date.desc()).all()

@app.delete("/admin/users/{user_id}")
def admin_delete_user(user_id: int, db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()
    return {"message": "User deleted"}

@app.put("/admin/files/{file_id}/move")
def admin_move_file(file_id: int, year_id: int, db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    file = db.query(models.File).filter(models.File.id == file_id).first()
    if not file:
        raise HTTPException(status_code=404, detail="File not found")
    
    target_year = db.query(models.ExamYear).filter(models.ExamYear.id == year_id).first()
    if not target_year:
        raise HTTPException(status_code=404, detail="Target year not found")
        
    file.year_id = year_id
    db.commit()
    return {"message": "File moved successfully"}

@app.delete("/admin/files/{file_id}")
def admin_delete_file(file_id: int, db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    file = db.query(models.File).filter(models.File.id == file_id).first()
    if not file:
        raise HTTPException(status_code=404, detail="File not found")
    
    if os.path.exists(file.file_url):
        os.remove(file.file_url)
        
    db.delete(file)
    db.commit()
    return {"message": "File deleted"}

@app.get("/admin/stats")
def admin_get_stats(db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    total_users = db.query(models.User).count()
    total_files = db.query(models.File).count()
    views_query = db.query(models.File.view_count).all()
    sum_views = sum([v[0] for v in views_query])
    
    return {
        "total_users": total_users,
        "total_files": total_files,
        "total_views": sum_views
    }

@app.get("/stats")
def get_public_stats(db: Session = Depends(get_db)):
    total_users = db.query(models.User).count()
    total_files = db.query(models.File).count()
    return {
        "total_users": total_users,
        "total_files": total_files
    }

# --- Blog Endpoints ---

@app.get("/blog", response_model=List[schemas.BlogPostResponse])
def get_blogs(db: Session = Depends(get_db)):
    return db.query(models.BlogPost).order_by(models.BlogPost.created_at.desc()).all()

@app.get("/blog/{blog_id}", response_model=schemas.BlogPostResponse)
def get_blog(blog_id: int, db: Session = Depends(get_db)):
    post = db.query(models.BlogPost).filter(models.BlogPost.id == blog_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Blog post not found")
    return post

@app.post("/admin/blog", response_model=schemas.BlogPostResponse)
def create_blog(post: schemas.BlogPostCreate, db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    db_post = models.BlogPost(**post.dict(), author_id=admin.id)
    db.add(db_post)
    db.commit()
    db.refresh(db_post)
    return db_post

@app.put("/admin/blog/{blog_id}", response_model=schemas.BlogPostResponse)
def update_blog(blog_id: int, post: schemas.BlogPostCreate, db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    db_post = db.query(models.BlogPost).filter(models.BlogPost.id == blog_id).first()
    if not db_post:
        raise HTTPException(status_code=404, detail="Blog post not found")
    
    for key, value in post.dict().items():
        setattr(db_post, key, value)
    
    db.commit()
    db.refresh(db_post)
    return db_post

@app.delete("/admin/blog/{blog_id}")
def delete_blog(blog_id: int, db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    db_post = db.query(models.BlogPost).filter(models.BlogPost.id == blog_id).first()
    if not db_post:
        raise HTTPException(status_code=404, detail="Blog post not found")
    db.delete(db_post)
    db.commit()
    return {"message": "Blog post deleted"}

@app.post("/requests", response_model=schemas.FileRequestResponse)
def create_file_request(req: schemas.FileRequestCreate, db: Session = Depends(get_db)):
    db_req = models.FileRequest(**req.dict())
    db.add(db_req)
    db.commit()
    db.refresh(db_req)
    return db_req

@app.get("/admin/requests", response_model=List[schemas.FileRequestResponse])
def admin_get_requests(db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    return db.query(models.FileRequest).all()

@app.put("/admin/requests/{req_id}")
def admin_update_request(req_id: int, status: str, db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    req = db.query(models.FileRequest).filter(models.FileRequest.id == req_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    req.status = status
    db.commit()
    return {"message": f"Request marked as {status}"}

@app.post("/admin/settings", response_model=schemas.SystemSettingsResponse)
def admin_save_setting(setting: schemas.SystemSettingsBase, db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    db_setting = db.query(models.SystemSettings).filter(models.SystemSettings.key == setting.key).first()
    if db_setting:
        db_setting.value = setting.value
    else:
        db_setting = models.SystemSettings(key=setting.key, value=setting.value)
        db.add(db_setting)
    db.commit()
    db.refresh(db_setting)
    return db_setting

@app.get("/public/settings")
def get_public_settings(db: Session = Depends(get_db)):
    settings_keys = ["platform_name", "platform_logo", "platform_favicon", "email_verification"]
    results = {}
    for key in settings_keys:
        setting = db.query(models.SystemSettings).filter(models.SystemSettings.key == key).first()
        results[key] = setting.value if setting else None
    
    # Defaults
    if not results["platform_name"]: results["platform_name"] = "EthioExamHub"
    
    return results

@app.post("/admin/upload-brand")
async def upload_brand_asset(
    asset_type: str = Form(...), # logo, favicon
    file: UploadFile = FastAPIFile(...),
    db: Session = Depends(get_db),
    admin: models.User = Depends(admin_only)
):
    if not os.path.exists(UPLOAD_DIR):
        os.makedirs(UPLOAD_DIR)
        
    file_filename = f"brand_{asset_type}_{file.filename}"
    file_path = os.path.join(UPLOAD_DIR, file_filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    asset_url = file_path.replace(os.sep, '/')
    key = f"platform_{asset_type}"
    
    db_setting = db.query(models.SystemSettings).filter(models.SystemSettings.key == key).first()
    if db_setting:
        db_setting.value = asset_url
    else:
        db_setting = models.SystemSettings(key=key, value=asset_url)
        db.add(db_setting)
        
    db.commit()
    return {"message": f"{asset_type} uploaded", "url": asset_url}

@app.get("/admin/settings", response_model=List[schemas.SystemSettingsResponse])
def admin_get_settings(db: Session = Depends(get_db), admin: models.User = Depends(admin_only)):
    return db.query(models.SystemSettings).all()

@app.post("/auth/forgot-password")
def forgot_password(email: str, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="Email not found")
    return {"message": "If this email is registered, a reset link will be sent."}



