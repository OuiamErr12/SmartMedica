import uuid
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from app.graph import builder
from langgraph.checkpoint.memory import MemorySaver

# Pour l'API locale, on a besoin du checkpointer en mémoire
memory = MemorySaver()
graph = builder.compile(
    checkpointer=memory,
    interrupt_before=["patient_input", "physician_review"]
)

from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Système Multi-Agents Médical API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

class StartRequest(BaseModel):
    thread_id: str
    patient_case: str

class ResumeRequest(BaseModel):
    thread_id: str
    response: str

@app.post("/sessions/start")
def create_session():
    import random
    thread_id = f"SM-{random.randint(1000, 9999)}"
    return {"thread_id": thread_id, "status": "created"}

@app.post("/consultation/start")
def start_consultation(request: StartRequest):
    thread_id = request.thread_id
    patient_case = request.patient_case
    
    if not thread_id or not patient_case:
        raise HTTPException(status_code=400, detail="thread_id and patient_case required")
        
    config = {"configurable": {"thread_id": thread_id}}
    # On initialise l'état avec toutes les clés nécessaires pour éviter les KeyErrors
    initial_state = {
        "messages": [],
        "patient_case": patient_case, 
        "question_count": 0, 
        "patient_responses": []
    }
    
    try:
        print(f"Starting consultation for thread {thread_id}...")
        # Exécuter jusqu'à la première interruption (patient_input)
        current_state = graph.invoke(initial_state, config=config)
        
        # Si pour une raison quelconque invoke ne retourne pas tout l'état, on le récupère via get_state
        if not current_state or not isinstance(current_state, dict) or "current_question" not in current_state:
            print("Current state incomplete, fetching from checkpointer...")
            snapshot = graph.get_state(config)
            if snapshot and snapshot.values:
                current_state = snapshot.values
            else:
                # Si on n'a toujours rien, on essaie d'attendre un peu ou on crée un état par défaut
                print("Warning: State snapshot empty.")
                current_state = current_state or {}
        
        print(f"Consultation started. Question: {current_state.get('current_question')}")
        
        return {
            "thread_id": thread_id,
            "status": "waiting_patient",
            "question": current_state.get("current_question", "Pouvez-vous me donner plus de détails ?"),
            "question_number": current_state.get("question_count", 1)
        }
    except Exception as e:
        print(f"CRITICAL ERROR in start_consultation: {type(e).__name__}: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Erreur interne: {str(e)}")

@app.post("/consultation/resume")
def resume_consultation(request: ResumeRequest):
    thread_id = request.thread_id
    response_text = request.response
    
    if not thread_id or not response_text:
        raise HTTPException(status_code=400, detail="thread_id and response required")
        
    config = {"configurable": {"thread_id": thread_id}}
    state_data = graph.get_state(config)
    
    if not state_data or not state_data.next:
        raise HTTPException(status_code=400, detail="Session not found or not interrupted")
        
    next_node = state_data.next[0]
    
    # Mise à jour de l'état selon l'attente
    if next_node == "patient_input":
        current_state = state_data.values
        responses = list(current_state.get("patient_responses", []))
        responses.append({
            "question": current_state.get("current_question"),
            "answer": response_text
        })
        graph.update_state(config, {"patient_responses": responses}, as_node="patient_input")
        
    elif next_node == "physician_review":
        graph.update_state(config, {"physician_treatment": response_text}, as_node="physician_review")
        
    else:
        raise HTTPException(status_code=400, detail="Invalid node to resume")
        
    try:
        # Relancer le graphe
        # invoke retourne l'état après exécution/interruption
        current_state = graph.invoke(None, config=config)
        
        if not current_state:
            snapshot = graph.get_state(config)
            current_state = snapshot.values if snapshot else {}

        # Analyser l'état pour la réponse
        next_nodes = graph.get_state(config).next
        
        if "patient_input" in next_nodes:
            return {
                "status": "waiting_patient",
                "question": current_state.get("current_question"),
                "question_number": current_state.get("question_count", 0)
            }
        elif "physician_review" in next_nodes:
            return {
                "status": "waiting_physician",
                "diagnostic_summary": current_state.get("diagnostic_summary"),
                "interim_care": current_state.get("interim_care")
            }
        elif not next_nodes or "FINISH" in next_nodes or current_state.get("final_report"):
            return {
                "status": "completed",
                "final_report": current_state.get("final_report")
            }
        else:
            return {"status": "processing", "next_steps": next_nodes}
    except Exception as e:
        print(f"Error in resume_consultation: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Erreur lors de la reprise: {str(e)}")

@app.get("/consultation/{thread_id}")
def get_consultation(thread_id: str):
    config = {"configurable": {"thread_id": thread_id}}
    state = graph.get_state(config)
    if not state:
        raise HTTPException(status_code=404, detail="Not found")
    return state.values

@app.get("/consultation/{thread_id}/report")
def get_report(thread_id: str):
    config = {"configurable": {"thread_id": thread_id}}
    state = graph.get_state(config)
    if not state or not state.values.get("final_report"):
        raise HTTPException(status_code=404, detail="Report not found")
    return {"final_report": state.values.get("final_report")}
