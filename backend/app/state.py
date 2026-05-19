from typing import Annotated
from typing_extensions import TypedDict, Literal
from langgraph.graph.message import add_messages

class MedicalState(TypedDict, total=False):
    messages: Annotated[list, add_messages]
    next: Literal["diagnostic_agent", "patient_input", "physician_review", "report_agent", "FINISH"]
    question_count: int          # Compteur de questions posées (0 à 5)
    interim_care: str            # Recommandation intermédiaire
    diagnostic_summary: str      # Synthèse clinique préliminaire
    physician_treatment: str     # Traitement/conduite proposée par le médecin
    final_report: str            # Rapport final structuré
    patient_case: str             # Cas initial du patient
    current_question: str        # Question actuelle posée au patient
    patient_responses: list      # Liste des réponses du patient (dicts avec question et answer)
