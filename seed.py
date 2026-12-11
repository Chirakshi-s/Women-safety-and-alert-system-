from db import get_db, init_db

init_db()
conn = get_db()

if conn.execute("SELECT COUNT(*) FROM safe_locations").fetchone()[0] == 0:
    conn.execute("INSERT INTO users (name,email,password_hash) VALUES ('Test User','test@x.com','demo')")
    places = [("Clock Tower","area"), ("City Hospital","hospital"), ("Police Station","police"),
              ("Women Help Center","help_center"), ("Railway Station","area")]
    for p in places:
        conn.execute("INSERT INTO safe_locations (name,type) VALUES (?,?)", p)
    roads = [(1,2,4), (1,3,2), (3,2,3), (3,4,5), (5,1,3), (5,4,6)]
    for r in roads:
        conn.execute("INSERT INTO routes (from_id,to_id,distance) VALUES (?,?,?)", r)
    conn.commit()
    print("Sample data added!")
else:
    print("Data already there.")
conn.close()