import sqlite3

conn = sqlite3.connect("rad_databse/women_safety.db")
out = []
for (t,) in conn.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall():
    cols = [c[1] for c in conn.execute(f"PRAGMA table_info({t})")]
    count = conn.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0]
    out.append(f"{t} ({count} rows): " + ", ".join(cols))
conn.close()

text = "\n".join(out)
print(text)
open("db_summary.txt", "w").write(text)