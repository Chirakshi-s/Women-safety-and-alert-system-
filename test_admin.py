import requests

BASE = "http://127.0.0.1:5000"

# --- normal user ---
u = requests.Session()
u.post(BASE + "/api/login", json={"email": "chi@x.com", "password": "123456"})
u.post(BASE + "/api/sos", json={"location": "Bus Stand"})

print("1. Normal user tries admin page (should be 'Admin only'):")
print(u.get(BASE + "/api/admin/sos").json())

# --- admin ---
a = requests.Session()
print("2. Admin login:")
print(a.post(BASE + "/api/login", json={"email": "admin@x.com", "password": "admin123"}).json())

print("3. Admin sees all SOS requests:")
rows = a.get(BASE + "/api/admin/sos").json()
for r in rows:
    print(r)

first_id = rows[0]["id"]
print("4. Admin updates request", first_id, "to in_progress:")
print(a.patch(BASE + f"/api/admin/sos/{first_id}", json={"status": "in_progress"}).json())

print("5. Invalid status (should fail):")
print(a.patch(BASE + f"/api/admin/sos/{first_id}", json={"status": "abc"}).json())

print("6. Admin sees all users:")
print(a.get(BASE + "/api/admin/users").json())