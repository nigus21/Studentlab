import sqlite3

def upgrade_db():
    conn = sqlite3.connect("d:/FAST TRACK CODE/uni/backend/uni_resource.db")
    cursor = conn.cursor()
    
    # Check files table for duration_minutes
    cursor.execute("PRAGMA table_info(files)")
    columns = [row[1] for row in cursor.fetchall()]
    
    if "duration_minutes" not in columns:
        cursor.execute("ALTER TABLE files ADD COLUMN duration_minutes INTEGER DEFAULT 120")
        print("Added duration_minutes column to files")
        
    # Create exam_attempts table if not exists
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS exam_attempts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        file_id INTEGER,
        status VARCHAR DEFAULT 'in_progress',
        score INTEGER,
        start_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        end_time DATETIME,
        time_remaining INTEGER,
        current_question_index INTEGER DEFAULT 0,
        answers VARCHAR DEFAULT '{}',
        marked_review VARCHAR DEFAULT '[]',
        FOREIGN KEY(user_id) REFERENCES users(id),
        FOREIGN KEY(file_id) REFERENCES files(id)
    )
    """)
    print("Created exam_attempts table")
    
    conn.commit()
    conn.close()

if __name__ == "__main__":
    upgrade_db()
