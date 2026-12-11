from db import get_db

conn = get_db()

cols = [c["name"] for c in conn.execute("PRAGMA table_info(sos_requests)")]
if "latitude" not in cols:
    conn.execute("ALTER TABLE sos_requests ADD COLUMN latitude REAL")
    print("latitude added")
if "longitude" not in cols:
    conn.execute("ALTER TABLE sos_requests ADD COLUMN longitude REAL")
    print("longitude added")

ucols = [c["name"] for c in conn.execute("PRAGMA table_info(users)")]
if "phone" not in ucols:
    conn.execute("ALTER TABLE users ADD COLUMN phone TEXT")
    print("phone added to users")

conn.commit()
conn.close()
print("Done")