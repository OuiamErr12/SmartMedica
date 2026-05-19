import requests

url = "http://localhost:8000/consultation/start"
data = {
    "thread_id": "test-123",
    "patient_case": "Patient de 35 ans, toux sèche depuis 3 jours, fièvre 38°C"
}
try:
    response = requests.post(url, json=data)
    print("Status Code:", response.status_code)
    print("Response:", response.json())
except Exception as e:
    print("Error:", e)
