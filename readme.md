# Women Safety & Emergency Alert System (Backend)

Team: Suraksha Squad
Backend: Python, Flask, SQLite

## Setup
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt

## Run
python seed.py
python make_admin.py
python app.py

## Test
python demo.py

## Files
- app.py: Flask routes (register, login, contacts, SOS, history, admin)
- dsa.py: Queue, Hash Table, Graph, Dijkstra
- db.py: database connection
- schema.sql: table definitions
- seed.py: sample places and roads
- make_admin.py: creates admin account

## Main endpoints
POST /api/register, POST /api/login, POST /api/logout
GET, POST /api/contacts, DELETE /api/contacts/<id>
POST /api/sos, GET /api/history
GET /api/locations, GET /api/nearest-safe/<id>, GET /api/route?from=&to=
GET /api/admin/sos, PATCH /api/admin/sos/<id>, GET /api/admin/users
GET /api/queue, POST /api/process-next (admin only)

Admin login: admin@x.com / admin123