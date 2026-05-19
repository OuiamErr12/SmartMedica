from app.state import MedicalState

def supervisor(state: MedicalState) -> dict:
    """Orchestrateur du workflow"""
    question_count = state.get("question_count", 0)
    current_question = state.get("current_question")
    patient_responses = state.get("patient_responses", [])
    diagnostic_summary = state.get("diagnostic_summary")
    physician_treatment = state.get("physician_treatment")
    final_report = state.get("final_report")

    if question_count < 5 or (question_count == 5 and not diagnostic_summary):
        # Si une question est en cours et qu'elle n'a pas été répondue
        if current_question and len(patient_responses) < question_count:
            return {"next": "patient_input"}
        return {"next": "diagnostic_agent"}
    elif question_count >= 5 and not physician_treatment:
        return {"next": "physician_review"}
    elif physician_treatment and not final_report:
        return {"next": "report_agent"}
    else:
        return {"next": "FINISH"}
