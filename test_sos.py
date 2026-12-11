import requests

BASE = "http://127.0.0.1:5000"
s = requests.Session()

print("1. SOS without login (should fail):")
print(s.post(BASE + "/api/sos", json={"location": "Clock Tower"}).json())

print("2. Login:")
print(s.post(BASE + "/api/login",
             json={"email": "chi@x.com", "password": "123456"}).json())

print("3. Send SOS:")
print(s.post(BASE + "/api/sos", json={"location": "Clock Tower"}).json())

print("4. Send second SOS:")
print(s.post(BASE + "/api/sos", json={"location": "Railway Station"}).json())

print("5. Queue:")
print(s.get(BASE + "/api/queue").json())

print("6. Process next (first should leave first):")
print(s.post(BASE + "/api/process-next").json())

print("7. My history:")
for row in s.get(BASE + "/api/history").json():
    print(row)