from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Enum, Table
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from .database import Base

class UserRole(str, enum.Enum):
    STUDENT = "student"
    ADMIN = "admin"

class FileType(str, enum.Enum):
    LECTURE = "lecture"
    EXAM = "exam"
    ASSIGNMENT = "assignment"
    LAB = "lab"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    email = Column(String, unique=True, index=True)
    password_hash = Column(String)
    university_id = Column(Integer, ForeignKey("universities.id"), nullable=True)
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=True)
    year = Column(Integer, nullable=True)
    semester = Column(Integer, nullable=True)
    role = Column(String, default=UserRole.STUDENT)
    is_verified = Column(Integer, default=0) # 0 = no, 1 = yes
    is_active = Column(Integer, default=1)   # 1 = active, 0 = blocked
    verification_token = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    university = relationship("University", back_populates="users")
    department = relationship("Department", back_populates="users")

class University(Base):
    __tablename__ = "universities"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)

    departments = relationship("Department", back_populates="university")
    users = relationship("User", back_populates="university")

class Department(Base):
    __tablename__ = "departments"

    id = Column(Integer, primary_key=True, index=True)
    university_id = Column(Integer, ForeignKey("universities.id"), nullable=True)
    name = Column(String)

    university = relationship("University", back_populates="departments")
    users = relationship("User", back_populates="department")

# --- New National Exam Structure ---

class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True) # Exit Exams, National Exams, Model Exams
    description = Column(String, nullable=True)

    exam_types = relationship("ExamType", back_populates="category", cascade="all, delete-orphan")

class ExamType(Base):
    __tablename__ = "exam_types"

    id = Column(Integer, primary_key=True, index=True)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=True)
    name = Column(String, index=True) # Engineering, Computer Science, Grade 12 etc
    description = Column(String, nullable=True)

    category = relationship("Category", back_populates="exam_types")
    years = relationship("ExamYear", back_populates="exam_type", cascade="all, delete-orphan")

class ExamYear(Base):
    __tablename__ = "exam_years"

    id = Column(Integer, primary_key=True, index=True)
    exam_type_id = Column(Integer, ForeignKey("exam_types.id"))
    year = Column(String, index=True) # 2018, 2019 etc

    exam_type = relationship("ExamType", back_populates="years")
    files = relationship("File", back_populates="year_ref", cascade="all, delete-orphan")

class File(Base):
    __tablename__ = "files"

    id = Column(Integer, primary_key=True, index=True)
    year_id = Column(Integer, ForeignKey("exam_years.id"))
    title = Column(String)
    description = Column(String, nullable=True)
    file_url = Column(String)
    file_type = Column(String) # lecture, exam, assignment, lab
    exam_status = Column(String, default="pending") # pending, processing, ready, failed
    duration_minutes = Column(Integer, default=120)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=True)
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=True)
    year = Column(String, nullable=True)
    uploaded_by = Column(Integer, ForeignKey("users.id"))
    upload_date = Column(DateTime, default=datetime.utcnow)
    view_count = Column(Integer, default=0)

    year_ref = relationship("ExamYear", back_populates="files")
    category = relationship("Category")
    department = relationship("Department")
    uploader = relationship("User")
    questions = relationship("Question", back_populates="file", cascade="all, delete-orphan")

class Question(Base):
    __tablename__ = "questions"

    id = Column(Integer, primary_key=True, index=True)
    file_id = Column(Integer, ForeignKey("files.id"))
    question_text = Column(String)
    option_a = Column(String)
    option_b = Column(String)
    option_c = Column(String)
    option_d = Column(String)
    correct_option = Column(String, nullable=True) 
    explanation = Column(String, nullable=True)

    file = relationship("File", back_populates="questions")

class ExamAttempt(Base):
    __tablename__ = "exam_attempts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    file_id = Column(Integer, ForeignKey("files.id"))
    status = Column(String, default="in_progress") # in_progress, completed
    score = Column(Integer, nullable=True)
    start_time = Column(DateTime, default=datetime.utcnow)
    end_time = Column(DateTime, nullable=True)
    time_remaining = Column(Integer, nullable=True) # seconds
    current_question_index = Column(Integer, default=0)
    answers = Column(String, default="{}") # JSON string
    marked_review = Column(String, default="[]") # JSON string
    
    user = relationship("User")
    file = relationship("File")

# --- Support ---

class FileRequest(Base):
    __tablename__ = "file_requests"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    exam_type_name = Column(String)
    year_name = Column(String)
    details = Column(String, nullable=True)
    status = Column(String, default="pending") # pending, fulfilled, rejected
    request_date = Column(DateTime, default=datetime.utcnow)

    user = relationship("User")

class SystemSettings(Base):
    __tablename__ = "system_settings"
    
    id = Column(Integer, primary_key=True, index=True)
    key = Column(String, unique=True, index=True)
    value = Column(String)

class BlogPost(Base):
    __tablename__ = "blog_posts"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    content = Column(String)
    excerpt = Column(String, nullable=True)
    image_url = Column(String, nullable=True)
    author_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    author = relationship("User")
