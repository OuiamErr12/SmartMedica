import sys
import os
# Add the current directory to sys.path to import app
sys.path.append(os.getcwd())

from app.graph import graph
import uuid

def test_start():
    thread_id = str(uuid.uuid4())
    patient_case = "J'ai mal à la poitrine et au bras gauche"
    config = {"configurable": {"thread_id": thread_id}}
    initial_state = {
        "messages": [],
        "patient_case": patient_case, 
        "question_count": 0, 
        "patient_responses": []
    }
    
    print(f"Starting graph for thread {thread_id}...")
    try:
        current_state = graph.invoke(initial_state, config=config)
        print("Graph invoked successfully.")
        print(f"Current state keys: {current_state.keys()}")
        print(f"Question: {current_state.get('current_question')}")
        print(f"Count: {current_state.get('question_count')}")
    except Exception as e:
        print(f"Error: {type(e).__name__}: {str(e)}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_start()
