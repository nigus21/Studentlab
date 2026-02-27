from app.database import SessionLocal
from app import models

def seed_data():
    db = SessionLocal()
    
    # 1. Main Categories
    c1 = models.Category(name="Exit Exams")
    c2 = models.Category(name="National Exams")
    c3 = models.Category(name="Model Exams")
    db.add_all([c1, c2, c3])
    db.commit()
    db.refresh(c1)
    db.refresh(c2)
    db.refresh(c3)
    
    # 2. Exam Types for Exit Exams
    et1 = models.ExamType(name="Engineering Exit Exam", category_id=c1.id)
    et2 = models.ExamType(name="Computer Science Exit Exam", category_id=c1.id)
    db.add_all([et1, et2])
    db.commit()
    db.refresh(et1)
    db.refresh(et2)
    
    # 3. Years
    y1 = models.ExamYear(year="2024", exam_type_id=et1.id)
    y2 = models.ExamYear(year="2024", exam_type_id=et2.id)
    db.add_all([y1, y2])
    db.commit()
    
    # 4. University & Departments (needed for registration)
    u1 = models.University(name="Addis Ababa University")
    db.add(u1)
    db.commit()
    db.refresh(u1)
    
    d1 = models.Department(name="Software Engineering", university_id=u1.id)
    d2 = models.Department(name="Civil Engineering", university_id=u1.id)
    db.add_all([d1, d2])
    db.commit()

    print("Platform data seeded successfully!")

if __name__ == "__main__":
    seed_data()
