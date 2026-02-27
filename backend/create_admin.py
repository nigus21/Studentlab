from app.database import SessionLocal
from app import models, auth

def create_admin():
    db = SessionLocal()
    email = "admin@ethioexamhub.com"
    db_user = db.query(models.User).filter(models.User.email == email).first()
    if db_user:
        print("Admin user already exists.")
        return

    hashed_password = auth.get_password_hash("admin123")
    new_user = models.User(
        name="System Admin",
        email=email,
        password_hash=hashed_password,
        role="admin"
    )
    db.add(new_user)
    db.commit()
    print(f"Admin user created successfully: {email} / admin123")

if __name__ == "__main__":
    create_admin()
