import sqlite3

def upgrade_db():
    conn = sqlite3.connect("d:/FAST TRACK CODE/uni/backend/uni_resource.db")
    cursor = conn.cursor()
    cursor.execute("PRAGMA table_info(files)")
    columns = [row[1] for row in cursor.fetchall()]
    
    if "category_id" not in columns:
        cursor.execute("ALTER TABLE files ADD COLUMN category_id INTEGER")
    if "department_id" not in columns:
        cursor.execute("ALTER TABLE files ADD COLUMN department_id INTEGER")
    if "year" not in columns:
        cursor.execute("ALTER TABLE files ADD COLUMN year VARCHAR")
        
    conn.commit()
    conn.close()
    print("Database updated for v3 (File category, dept, year).")

if __name__ == "__main__":
    upgrade_db()
