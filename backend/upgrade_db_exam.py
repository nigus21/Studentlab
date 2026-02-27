import sqlite3

def upgrade_db():
    conn = sqlite3.connect("d:/FAST TRACK CODE/uni/backend/uni_resource.db")
    cursor = conn.cursor()
    
    cursor.execute("PRAGMA table_info(files)")
    columns = [row[1] for row in cursor.fetchall()]
    
    if "exam_status" not in columns:
        cursor.execute("ALTER TABLE files ADD COLUMN exam_status VARCHAR DEFAULT 'pending'")
        print("Added exam_status column to files")
    
    conn.commit()
    conn.close()

if __name__ == "__main__":
    upgrade_db()
