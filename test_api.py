import requests

BASE = "http://127.0.0.1:5000"
s = requests.Session()      # remembers the login cookie

print("1. Register:")
print(s.post(BASE + "/api/register",
             json={"name": "Chirakshi", "email": "chi@x.com", "password": "123456"}).json())

print("2. Register same email again (should fail):")
print(s.post(BASE + "/api/register",
             json={"name": "Chirakshi", "email": "chi@x.com", "password": "123456"}).json())

print("3. Contacts before login (should fail):")
print(s.get(BASE + "/api/contacts").json())

print("4. Wrong password (should fail):")
print(s.post(BASE + "/api/login",
             json={"email": "chi@x.com", "password": "wrong"}).json())

print("5. Login:")
print(s.post(BASE + "/api/login",
             json={"email": "chi@x.com", "password": "123456"}).json())

print("6. Add contact:")
print(s.post(BASE + "/api/contacts",
             json={"name": "Mom", "phone": "9999999999"}).json())

print("7. See contacts:")
print(s.get(BASE + "/api/contacts").json())