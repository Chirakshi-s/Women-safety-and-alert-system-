import sqlite3
from pathlib import Path
from datetime import datetime

folder = Path(__file__).parent
db_path = folder.parent / "women_safety.db"
report_path = folder / "Database_Schema_Report.md"

conn = sqlite3.connect(
    f"file:{db_path.as_posix()}?mode=ro",
    uri=True
)
conn.row_factory = sqlite3.Row

lines = [
    "# WOMEN SAFETY & EMERGENCY ALERT SYSTEM",
    "## DATABASE HANDOVER DOCUMENT",
    "",
    f"Generated: {datetime.now().strftime('%d-%m-%Y %H:%M')}",
    "Database: women_safety.db",
    "Database type: SQLite",
    f"SQLite version: {sqlite3.sqlite_version}",
    "",
    "## 1. DATABASE OVERVIEW",
    ""
]

tables = conn.execute("""
    SELECT name, sql FROM sqlite_master
    WHERE type='table' AND name NOT LIKE 'sqlite_%'
    ORDER BY name
""").fetchall()

lines.append(f"Total tables: {len(tables)}")
lines.append("")

for table in tables:
    name = table["name"]
    lines += [f"## 2. TABLE: {name}", "", "### Table definition", "```sql",
              table["sql"] or "Definition unavailable", "```", "",
              "### Columns", "",
              "| Column | Data Type | Not Null | Default | Primary Key |",
              "|---|---|---|---|---|"]

    columns = conn.execute(
        f'PRAGMA table_info("{name}")'
    ).fetchall()

    for col in columns:
        lines.append(
            f"| {col['name']} | {col['type']} | "
            f"{'Yes' if col['notnull'] else 'No'} | "
            f"{col['dflt_value'] or '-'} | "
            f"{'Yes' if col['pk'] else 'No'} |"
        )

    lines += ["", "### Foreign keys", ""]

    foreign_keys = conn.execute(
        f'PRAGMA foreign_key_list("{name}")'
    ).fetchall()

    if foreign_keys:
        for fk in foreign_keys:
            lines.append(
                f"- `{fk['from']}` references "
                f"`{fk['table']}({fk['to']})`"
            )
    else:
        lines.append("No foreign keys.")

    count = conn.execute(
        f'SELECT COUNT(*) FROM "{name}"'
    ).fetchone()[0]

    lines += ["", f"Current record count: {count}", ""]

lines += ["## 3. INDEXES", ""]

indexes = conn.execute("""
    SELECT name, tbl_name, sql
    FROM sqlite_master
    WHERE type='index' AND name NOT LIKE 'sqlite_%'
    ORDER BY tbl_name, name
""").fetchall()

for idx in indexes:
    lines.append(
        f"- **{idx['name']}** — Table: `{idx['tbl_name']}`"
    )
    if idx["sql"]:
        lines.append(f"  - SQL: `{idx['sql']}`")

lines += ["", "## 4. TRIGGERS", ""]

triggers = conn.execute("""
    SELECT name, tbl_name, sql
    FROM sqlite_master
    WHERE type='trigger'
    ORDER BY name
""").fetchall()

for trigger in triggers:
    lines += [
        f"### {trigger['name']}",
        f"Table: `{trigger['tbl_name']}`",
        "```sql",
        trigger["sql"] or "",
        "```",
        ""
    ]

integrity = conn.execute("PRAGMA integrity_check").fetchone()[0]
fk_violations = conn.execute("PRAGMA foreign_key_check").fetchall()

lines += [
    "## 5. DATABASE VALIDATION",
    "",
    f"- SQLite integrity check: **{integrity}**",
    f"- Foreign key violations: **{len(fk_violations)}**",
    f"- Total tables: **{len(tables)}**",
    f"- Total indexes: **{len(indexes)}**",
    f"- Total triggers: **{len(triggers)}**",
    "",
    "## 6. HANDOVER NOTES",
    "",
    "- Main database file: `women_safety.db`",
    "- Backup file: `women_safety_completed_backup.db`",
    "- Backend technology planned: Python Flask",
    "- Database engine: SQLite",
    "- Backend integration testing is pending.",
    "- Backend team should verify SQL queries against this schema.",
    ""
]

report_path.write_text("\n".join(lines), encoding="utf-8")
conn.close()

print("SUCCESS: Database report generated.")
print(f"Report: {report_path}")
print(f"Tables: {len(tables)}")
print(f"Indexes: {len(indexes)}")
print(f"Triggers: {len(triggers)}")
print(f"Integrity: {integrity}")
print(f"Foreign key violations: {len(fk_violations)}")
