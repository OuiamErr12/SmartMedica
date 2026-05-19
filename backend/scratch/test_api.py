import requests

def test_api():
    print("Testing /sessions/start...")
    res1 = requests.post("http://localhost:8000/sessions/start")
    if res1.status_code != 200:
        print(res1.text)
        return
        
    thread_id = res1.json().get("thread_id")
    print(f"thread_id: {thread_id}")
    
    print("\nTesting /consultation/start...")
    res2 = requests.post("http://localhost:8000/consultation/start", json={
        "thread_id": thread_id,
        "patient_case": "J'ai mal au ventre depuis 3 jours et des nausées."
    })
    
    print(res2.json())
    
    for i in range(4):
        print(f"\nResuming consultation step {i+1}...")
        res = requests.post("http://localhost:8000/consultation/resume", json={
            "thread_id": thread_id,
            "response": f"Réponse fictive {i+1}"
        })
        print(res.json())

if __name__ == "__main__":
    test_api()
