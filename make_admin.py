from werkzeug.security import generate_password_hash
from db import get_db

conn = get_db()

# 1. add the column only if it is missing
cols = [c["name"] for c in conn.execute("PRAGMA table_info(users)")]
if "is_admin" not in cols:
    conn.execute("ALTER TABLE users ADD COLUMN is_admin INTEGER DEFAULT 0")
    print("Column is_admin added")

# 2. create the admin account
exists = conn.execute("SELECT id FROM users WHERE email='admin@x.com'").fetchone()
if not exists:
    conn.execute(
        "INSERT INTO users (name,email,password_hash,is_admin) VALUES (?,?,?,1)",
        ("Admin", "admin@x.com", generate_password_hash("admin123")))
    print("Admin created: admin@x.com / admin123")
else:
    print("Admin already exists")

conn.commit()
conn.close()