from flask import send_from_directory
import sqlite3
from flask import Flask, jsonify, request, session
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from db import get_db, init_db
import dsa
from functools import wraps
app = Flask(__name__)
app.secret_key = "suraksha-squad-secret-123"
CORS(app, supports_credentials=True)
def log_history(conn, sos_id, user_id, location, status):
    conn.execute(
        "INSERT INTO emergency_history (sos_id,user_id,location,status) VALUES (?,?,?,?)",
        (sos_id, user_id, location, status))
def admin_required(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        uid = session.get("user_id")
        if not uid:
            return jsonify({"error": "Please login first"}), 401
        conn = get_db()
        u = conn.execute("SELECT is_admin FROM users WHERE id=?", (uid,)).fetchone()
        conn.close()
        if not u or not u["is_admin"]:
            return jsonify({"error": "Admin only"}), 403
        return f(*args, **kwargs)
    return wrapper
@app.route("/")
def home():
    return jsonify({"message": "Women Safety backend is working!"})

@app.route("/api/locations")
def locations():
    conn = get_db()
    rows = conn.execute("SELECT id,name,type FROM safe_locations").fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])

@app.route("/api/sos", methods=["GET", "POST"])
def sos():
    uid = session.get("user_id")
    if not uid:
        return jsonify({"error": "Please login first"}), 401

    data = request.get_json(silent=True) or {}
    lat = data.get("latitude")
    lng = data.get("longitude")

    if lat is not None and lng is not None:
        location = f"{lat},{lng}"
        maps_link = f"https://www.google.com/maps/search/?api=1&query={lat},{lng}"
    else:
        location = data.get("location") or request.args.get("location", "unknown")
        maps_link = None

    conn = get_db()
    cur = conn.execute(
        "INSERT INTO sos_requests (user_id,location,latitude,longitude) VALUES (?,?,?,?)",
        (uid, location, lat, lng))
    sos_id = cur.lastrowid
    log_history(conn, sos_id, uid, location, "pending")
    conn.commit()
    conn.close()

    req = {"id": sos_id, "user_id": uid, "location": location}
    dsa.add_sos(req)
    return jsonify({"message": "SOS received", "request": req,
                    "maps_link": maps_link,
                    "people_in_queue": len(dsa.sos_queue)}), 201
@app.route("/api/queue")
@admin_required
def show_queue():
    return jsonify(list(dsa.sos_queue))

@app.route("/api/process-next", methods=["GET", "POST"])
@admin_required
def process_next():
    req = dsa.next_sos()
    if not req:
        return jsonify({"message": "Queue is empty"})
    conn = get_db()
    conn.execute("UPDATE sos_requests SET status='handled' WHERE id=?", (req["id"],))
    log_history(conn, req["id"], req["user_id"], req["location"], "handled")
    conn.commit()
    conn.close()
    return jsonify({"handled": req})

@app.route("/api/route")
def route():
    start = request.args.get("from", type=int)
    end = request.args.get("to", type=int)
    conn = get_db()
    routes = conn.execute("SELECT * FROM routes").fetchall()
    places = {p["id"]: p["name"] for p in conn.execute("SELECT id,name FROM safe_locations")}
    conn.close()
    graph = dsa.build_graph(routes)
    if start not in graph or end not in graph:
        return jsonify({"error": "Unknown location"}), 404
    dist, prev = dsa.dijkstra(graph, start)
    path = dsa.get_path(prev, start, end)
    if not path:
        return jsonify({"error": "No route found"}), 404
    return jsonify({"distance": dist[end], "path": [places[n] for n in path]})

@app.route("/api/nearest-safe/<int:start_id>")
def nearest_safe(start_id):
    conn = get_db()
    routes = conn.execute("SELECT * FROM routes").fetchall()
    places = {p["id"]: p for p in conn.execute("SELECT * FROM safe_locations")}
    conn.close()
    graph = dsa.build_graph(routes)
    if start_id not in graph:
        return jsonify({"error": "Unknown start location"}), 404
    dist, prev = dsa.dijkstra(graph, start_id)
    safe = [(d, n) for n, d in dist.items()
            if places[n]["type"] != "area" and d != float("inf")]
    if not safe:
        return jsonify({"error": "No reachable safe location"}), 404
    d, target = min(safe)
    path = dsa.get_path(prev, start_id, target)
    return jsonify({"destination": places[target]["name"], "distance": d,
                    "path": [places[n]["name"] for n in path]})

# ---------- REGISTER ----------
@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    phone = data.get("phone")

    if not (name and email and password):
        return jsonify({"error": "Name, email and password are required"}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400

    if dsa.users_table.get(email):
        return jsonify({"error": "This email is already registered"}), 409
    conn = get_db()
    try:
        cur = conn.execute(
            "INSERT INTO users (name,email,password_hash,phone) VALUES (?,?,?,?)",
            (name, email, generate_password_hash(password), phone))
        conn.commit()
        dsa.users_table.put(email, {"id": cur.lastrowid, "name": name})
    except sqlite3.IntegrityError:
        conn.close()
        return jsonify({"error": "This email is already registered"}), 409
    conn.close()
    return jsonify({"message": "Registered successfully"}), 201

# ---------- LOGIN ----------
@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    email = data.get("email")

    # 1. Fast lookup in the Hash Table (O(1) average)
    cached = dsa.users_table.get(email)
    if not cached:
        return jsonify({"error": "Wrong email or password"}), 401

    # 2. Verify the password hash from the database
    conn = get_db()
    user = conn.execute("SELECT * FROM users WHERE id=?", (cached["id"],)).fetchone()
    conn.close()
    if not user or not check_password_hash(user["password_hash"], data.get("password", "")):
        return jsonify({"error": "Wrong email or password"}), 401

    session["user_id"] = user["id"]
    return jsonify({"message": "Logged in", "name": user["name"]})
# ---------- LOGOUT ----------
@app.route("/api/logout", methods=["POST"])
def logout():
    session.clear()
    return jsonify({"message": "Logged out"})

# ---------- EMERGENCY CONTACTS ----------
@app.route("/api/contacts", methods=["GET", "POST"])
def contacts():
    uid = session.get("user_id")
    if not uid:
        return jsonify({"error": "Please login first"}), 401

    conn = get_db()
    if request.method == "POST":
        d = request.get_json(silent=True) or {}
        if not (d.get("name") and d.get("phone")):
            conn.close()
            return jsonify({"error": "Name and phone are required"}), 400
        conn.execute("INSERT INTO emergency_contacts (user_id,name,phone) VALUES (?,?,?)",
                     (uid, d["name"], d["phone"]))
        conn.commit()
        conn.close()
        return jsonify({"message": "Contact added"}), 201

    rows = conn.execute("SELECT id,name,phone FROM emergency_contacts WHERE user_id=?",
                        (uid,)).fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])

@app.route("/api/contacts/<int:cid>", methods=["DELETE"])
def delete_contact(cid):
    uid = session.get("user_id")
    if not uid:
        return jsonify({"error": "Please login first"}), 401
    conn = get_db()
    conn.execute("DELETE FROM emergency_contacts WHERE id=? AND user_id=?", (cid, uid))
    conn.commit()
    conn.close()
    return jsonify({"message": "Contact deleted"})
@app.route("/api/history")
def history():
    uid = session.get("user_id")
    if not uid:
        return jsonify({"error": "Please login first"}), 401
    conn = get_db()
    rows = conn.execute(
        "SELECT sos_id, location, status, event_time FROM emergency_history "
        "WHERE user_id=? ORDER BY id DESC", (uid,)).fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])
def load_queue():
    conn = get_db()
    rows = conn.execute(
        "SELECT id, user_id, location FROM sos_requests "
        "WHERE status='pending' ORDER BY id").fetchall()
    conn.close()
    for r in rows:
        dsa.add_sos(dict(r))
@app.errorhandler(404)
def not_found(e):
    return jsonify({"error": "Not found"}), 404

@app.errorhandler(500)
def server_error(e):
    return jsonify({"error": "Something went wrong on the server"}), 500       
@app.route("/api/admin/sos")
@admin_required
def admin_list():
    conn = get_db()
    rows = conn.execute(
        "SELECT s.id, u.name AS user_name, s.location, s.status, s.created_at "
        "FROM sos_requests s JOIN users u ON s.user_id = u.id "
        "ORDER BY s.id DESC").fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])

@app.route("/api/admin/sos/<int:sid>", methods=["PATCH"])
@admin_required
def update_status(sid):
    status = (request.get_json(silent=True) or {}).get("status")
    if status not in ("pending", "in_progress", "handled", "cancelled"):
        return jsonify({"error": "Invalid status"}), 400
    conn = get_db()
    row = conn.execute("SELECT * FROM sos_requests WHERE id=?", (sid,)).fetchone()
    if not row:
        conn.close()
        return jsonify({"error": "Request not found"}), 404
    conn.execute("UPDATE sos_requests SET status=? WHERE id=?", (status, sid))
    log_history(conn, sid, row["user_id"], row["location"], status)
    conn.commit()
    conn.close()
    if status != "pending":
        dsa.remove_sos(sid)          # it leaves the queue
    return jsonify({"message": "Status updated", "id": sid, "status": status})

@app.route("/api/admin/users")
@admin_required
def admin_users():
    conn = get_db()
    rows = conn.execute("SELECT id, name, email, is_admin FROM users").fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])
def load_users():
    conn = get_db()
    rows = conn.execute("SELECT id, name, email FROM users").fetchall()
    conn.close()
    for r in rows:
        dsa.users_table.put(r["email"], {"id": r["id"], "name": r["name"]})
@app.route("/app/")
def frontend_home():
    return send_from_directory("frontend", "index.html")

@app.route("/app/<path:filename>")
def frontend_files(filename):
    return send_from_directory("frontend", filename)
if __name__ == "__main__":
    init_db()
    load_queue()
    load_users()
    app.run(debug=True)