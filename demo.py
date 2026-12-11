import requests, random

BASE = "http://127.0.0.1:5000"
email = f"user{random.randint(100,999)}@x.com"

def show(title, resp):
    print(f"\n=== {title} ===")
    print(resp.json())

user = requests.Session()
admin = requests.Session()

show("1. Register a new user", user.post(BASE + "/api/register",
     json={"name": "Demo User", "email": email, "password": "123456"}))
show("2. Wrong password is rejected", user.post(BASE + "/api/login",
     json={"email": email, "password": "wrong"}))
show("3. Login", user.post(BASE + "/api/login",
     json={"email": email, "password": "123456"}))
show("4. Add emergency contact", user.post(BASE + "/api/contacts",
     json={"name": "Mom", "phone": "9999999999"}))
show("5. View emergency contacts", user.get(BASE + "/api/contacts"))

show("6. SOS number 1 (Clock Tower)", user.post(BASE + "/api/sos",
     json={"location": "Clock Tower"}))
show("7. SOS number 2 (Railway Station)", user.post(BASE + "/api/sos",
     json={"location": "Railway Station"}))

show("8. Normal user tries the queue (blocked)", user.get(BASE + "/api/queue"))
show("9. Admin login", admin.post(BASE + "/api/login",
     json={"email": "admin@x.com", "password": "admin123"}))
show("10. Admin sees the queue (oldest first)", admin.get(BASE + "/api/queue"))
show("11. Admin handles next (FIFO: Clock Tower leaves first)",
     admin.post(BASE + "/api/process-next"))
show("12. Queue after handling", admin.get(BASE + "/api/queue"))
show("13. Admin sees all requests", admin.get(BASE + "/api/admin/sos"))

show("14. Dijkstra: nearest safe place from Clock Tower",
     requests.get(BASE + "/api/nearest-safe/1"))
show("15. Dijkstra: shortest route Railway Station to City Hospital",
     requests.get(BASE + "/api/route?from=5&to=2"))

show("16. User's emergency history", user.get(BASE + "/api/history"))