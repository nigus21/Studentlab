import sqlite3

def upgrade_db():
    conn = sqlite3.connect("uni_resource.db")
    cursor = conn.cursor()
    
    # Check if is_verified exists
    cursor.execute("PRAGMA table_info(users)")
    columns = [row[1] for row in cursor.fetchall()]
    
    if "is_verified" not in columns:
        cursor.execute("ALTER TABLE users ADD COLUMN is_verified INTEGER DEFAULT 0")
        print("Added is_verified column")
        
    if "is_active" not in columns:
        cursor.execute("ALTER TABLE users ADD COLUMN is_active INTEGER DEFAULT 1")
        print("Added is_active column")
        
    if "verification_token" not in columns:
        cursor.execute("ALTER TABLE users ADD COLUMN verification_token VARCHAR")
        print("Added verification_token column")
        
    cursor.execute("UPDATE users SET is_verified = 1 WHERE role = 'admin'")
        
    conn.commit()
    conn.close()
    print("Database upgraded securely.")

if __name__ == "__main__":
    upgrade_db()
