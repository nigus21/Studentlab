from app.database import SessionLocal, engine
from app import models

def init_db():
    models.Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    # Check if data already exists
    if db.query(models.University).first():
        print("Database already initialized")
        return

    # Add Addis Ababa University
    aau = models.University(name="Addis Ababa University")
    db.add(aau)
    db.commit()
    db.refresh(aau)

    # Add Departments to AAU
    cs = models.Department(name="Computer Science", university_id=aau.id)
    software = models.Department(name="Software Engineering", university_id=aau.id)
    db.add(cs)
    db.add(software)
    db.commit()
    db.refresh(cs)
    db.refresh(software)

    # Add Courses to CS
    courses = [
        models.Course(name="Data Structures", department_id=cs.id, year=2, semester=1),
        models.Course(name="Object Oriented Programming", department_id=cs.id, year=2, semester=1),
        models.Course(name="Introduction to AI", department_id=cs.id, year=3, semester=1),
    ]
    db.add_all(courses)
    db.commit()

    print("Initial data seeded successfully!")
    db.close()

if __name__ == "__main__":
    init_db()
