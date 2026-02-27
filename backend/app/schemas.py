from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime
from .models import UserRole, FileType

class UserBase(BaseModel):
    name: str
    email: EmailStr
    university_id: Optional[int] = None
    department_id: Optional[int] = None
    year: Optional[int] = None
    semester: Optional[int] = None
    role: UserRole = UserRole.STUDENT
    is_verified: int = 0
    is_active: int = 1

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(UserBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    university_id: Optional[int] = None
    department_id: Optional[int] = None
    year: Optional[int] = None
    semester: Optional[int] = None
    role: Optional[UserRole] = None
    is_active: Optional[int] = None
    is_verified: Optional[int] = None

class Token(BaseModel):
    access_token: str
    token_type: str
    user_id: int

class TokenData(BaseModel):
    email: Optional[str] = None

class UniversityBase(BaseModel):
    name: str

class UniversityCreate(UniversityBase):
    pass

class UniversityResponse(UniversityBase):
    id: int
    class Config:
        from_attributes = True

class DepartmentBase(BaseModel):
    name: str
    university_id: Optional[int] = None

class DepartmentCreate(DepartmentBase):
    pass

class DepartmentResponse(DepartmentBase):
    id: int
    class Config:
        from_attributes = True

# --- New National Exam Structure Schemas ---

class CategoryBase(BaseModel):
    name: str
    description: Optional[str] = None

class CategoryCreate(CategoryBase):
    pass

class CategoryResponse(CategoryBase):
    id: int
    class Config:
        from_attributes = True

class ExamTypeBase(BaseModel):
    category_id: Optional[int] = None
    name: str
    description: Optional[str] = None

class ExamTypeCreate(ExamTypeBase):
    pass

class ExamTypeResponse(ExamTypeBase):
    id: int
    category_id: Optional[int] = None
    description: Optional[str] = None
    class Config:
        from_attributes = True

class ExamYearBase(BaseModel):
    exam_type_id: int
    year: str

class ExamYearCreate(ExamYearBase):
    pass

class ExamYearResponse(ExamYearBase):
    id: int
    class Config:
        from_attributes = True

class FileBase(BaseModel):
    title: str
    description: Optional[str] = None
    file_type: str
    category_id: Optional[int] = None
    department_id: Optional[int] = None
    year: Optional[str] = None
    duration_minutes: Optional[int] = 120

class FileCreate(FileBase):
    file_url: str
    uploaded_by: int

class FileResponse(FileBase):
    id: int
    file_url: str
    upload_date: datetime
    view_count: int
    exam_status: Optional[str] = "pending"
    class Config:
        from_attributes = True

class QuestionBase(BaseModel):
    question_text: str
    option_a: str
    option_b: str
    option_c: str
    option_d: str
    correct_option: Optional[str] = None
    explanation: Optional[str] = None

class QuestionResponse(QuestionBase):
    id: int
    file_id: int
    class Config:
        from_attributes = True

class ExamAttemptBase(BaseModel):
    file_id: int
    status: str = "in_progress"
    time_remaining: Optional[int] = None
    current_question_index: int = 0
    answers: str = "{}"
    marked_review: str = "[]"

class ExamAttemptCreate(ExamAttemptBase):
    pass

class ExamAttemptUpdate(BaseModel):
    status: Optional[str] = None
    time_remaining: Optional[int] = None
    current_question_index: Optional[int] = None
    answers: Optional[str] = None
    marked_review: Optional[str] = None
    score: Optional[int] = None

class ExamAttemptResponse(ExamAttemptBase):
    id: int
    user_id: int
    score: Optional[int] = None
    start_time: datetime
    end_time: Optional[datetime] = None
    class Config:
        from_attributes = True

class FileRequestBase(BaseModel):
    exam_type_name: str
    year_name: str
    details: Optional[str] = None

class FileRequestCreate(FileRequestBase):
    user_id: int

class FileRequestResponse(FileRequestBase):
    id: int
    user_id: int
    status: str
    request_date: datetime
    class Config:
        from_attributes = True

class SystemSettingsBase(BaseModel):
    key: str
    value: str

class SystemSettingsResponse(SystemSettingsBase):
    id: int
    class Config:
        from_attributes = True

class BlogPostBase(BaseModel):
    title: str
    content: str
    excerpt: Optional[str] = None
    image_url: Optional[str] = None

class BlogPostCreate(BlogPostBase):
    pass

class BlogPostResponse(BlogPostBase):
    id: int
    author_id: int
    created_at: datetime
    updated_at: datetime
    class Config:
        from_attributes = True
