import random
from app.state import MedicalState
from app.tools.care_tools import recommend_interim_care
from app.tools.patient_tools import HeuristicBrain

def diagnostic_agent(state: MedicalState) -> dict:
    question_count = state.get("question_count", 0)
    patient_case = state.get("patient_case", "")
    patient_responses = state.get("patient_responses", [])
    
    if question_count < 5:
        # On utilise directement HeuristicBrain pour éviter les lenteurs de l'invocation d'outil
        # et régler les problèmes d'imports circulaires
        question = HeuristicBrain.get_question(patient_case, patient_responses)
        
        return {
            "current_question": question,
            "question_count": question_count + 1
        }
    else:
        summary = HeuristicBrain.generate_summary(patient_case, patient_responses)
        # On garde l'invocation d'outil pour MCP car elle est asynchrone via thread dans care_tools
        care_res = recommend_interim_care.invoke({
            "summary": summary,
            "symptoms": patient_case
        })
        
        return {
            "diagnostic_summary": summary,
            "interim_care": care_res,
            "current_question": ""
        }
