from app.database import SessionLocal
from app import models

def seed_universities():
    db = SessionLocal()
    
    universities_data = {
        "Abbi Addi College of Education": ["Teaching", "Social Science", "Natural Science"],
        "Adama Science and Technology University": ["Software Engineering", "Computer Science", "Mechanical Engineering", "Civil Engineering", "Electrical Engineering", "Architecture"],
        "Addis Ababa Science and Technology University": ["Software Engineering", "Mechanical Engineering", "Electrical Engineering", "Civil Engineering", "Biotechnology"],
        "Addis Ababa University": ["Software Engineering", "Civil Engineering", "Mechanical Engineering", "Electrical Engineering", "Computer Science", "Medicine", "Pharmacy", "Law", "Economics", "Management", "Accounting"],
        "Adigrat University": ["Medicine", "Engineering", "Business", "Social Science"],
        "Ambo University": ["Agriculture", "Business", "Computational Science", "Technology", "Social Science"],
        "Arba Minch University": ["Civil Engineering", "Water Resources Engineering", "Hydraulics Engineering", "Agricultural Engineering", "Computer Science", "Accounting"],
        "Arsi University": ["Health Science", "Agriculture", "Business"],
        "Assosa University": ["Engineering", "Computing", "Business", "Social Science", "Natural Science"],
        "Axum University": ["Health", "Technology", "Agriculture", "Business"],
        "Bahir Dar University": ["Computing", "Maritime", "Textile and Fashion", "Civil Engineering", "Mechanical Engineering", "Electrical Engineering"],
        "Bule Hora University": ["Engineering", "Social Science", "Health"],
        "Debre Berhan University": ["Computer Science", "Information Technology", "Civil Engineering", "Mechanical Engineering", "Management"],
        "Debre Markos University": ["Computer Science", "Civil Engineering", "Accounting", "Medicine", "Nursing"],
        "Debre Tabor University": ["Health", "Technology", "Business"],
        "Dilla University": ["Technology", "Health", "Social Science"],
        "Dire Dawa University": ["Civil Engineering", "Information Technology", "Electrical Engineering", "Mechanical Engineering"],
        "Ethiopian Civil Service University": ["Urban Planning", "Law", "Management"],
        "Gambella University": ["Agriculture", "Engineering", "Business"],
        "Gondar University": ["Medicine", "Pharmacy", "Public Health", "Computer Science", "Biology", "Chemistry"],
        "Haramaya University": ["Agriculture", "Health Science", "Technology", "Law"],
        "Hawassa University": ["Medicine", "Agriculture", "Computer Science", "Civil Engineering", "Management"],
        "Injibara University": ["Agriculture", "Natural Science", "Social Science"],
        "Jijiga University": ["Health Science", "Engineering", "Business and Economics", "Dryland Agriculture"],
        "Jimma University": ["Medicine", "Pharmacy", "Civil Engineering", "Mechanical Engineering", "Electrical Engineering", "Computer Science"],
        "Jinka University": ["Agriculture", "Business"],
        "Kotebe Metropolitan University": ["Teaching", "Urban Management"],
        "Madda Walabu University": ["Health", "Agriculture", "Technology"],
        "Mekelle University": ["Medicine", "Civil Engineering", "Mechanical Engineering", "Law", "Computer Science"],
        "Metu University": ["Health", "Engineering"],
        "Mizan-Tepi University": ["Engineering", "Computing", "Health", "Social Science", "Agriculture"],
        "Oda Bultum University": ["Agriculture", "Technology"],
        "Raya University": ["Business", "Technology"],
        "Samara University": ["Health", "Dryland Agriculture"],
        "Wachamo University": ["Health", "Engineering", "Business"],
        "Wolaita Sodo University": ["Medicine", "Engineering", "Agriculture"],
        "Wolkite University": ["Technology", "Health"],
        "Wollo University": ["Computer Science", "Information Systems", "Mechanical Engineering", "Electrical Engineering"],
        "Wollega University": ["Health", "Engineering", "Business"]
    }

    print("Seeding detailed University data...")
    
    for uni_name, depts in sorted(universities_data.items()):
        # Check if university exists
        db_uni = db.query(models.University).filter(models.University.name == uni_name).first()
        if not db_uni:
            db_uni = models.University(name=uni_name)
            db.add(db_uni)
            db.commit()
            db.refresh(db_uni)
            print(f"Added University: {uni_name}")
        
        for dept_name in depts:
            # Check if department exists for this uni
            db_dept = db.query(models.Department).filter(
                models.Department.name == dept_name, 
                models.Department.university_id == db_uni.id
            ).first()
            if not db_dept:
                db_dept = models.Department(name=dept_name, university_id=db_uni.id)
                db.add(db_dept)
                print(f"  - Added Dept: {dept_name}")
    
    db.commit()
    print("University and Department seeding completed!")

if __name__ == "__main__":
    seed_universities()
