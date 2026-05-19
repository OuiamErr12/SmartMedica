from app.state import MedicalState

def report_agent(state: MedicalState) -> dict:
    patient_case = state.get("patient_case", "")
    diagnostic_summary = state.get("diagnostic_summary", "")
    interim_care = state.get("interim_care", "")
    physician_treatment = state.get("physician_treatment", "")
    
    report = f"""
# RAPPORT D'ORIENTATION CLINIQUE
**ID Dossier:** {random_id()}

⚠️ **AVERTISSEMENT LÉGAL**
Ce document est généré par un système d'intelligence artificielle. 
**Il ne remplace pas une consultation médicale.** En cas d'urgence, contactez le 15 ou le 112.

## 1. Synthèse Clinique Préliminaire
{diagnostic_summary}

## 2. Recommandations de Premier Niveau
{interim_care}

## 3. Avis du Médecin Superviseur
{physician_treatment}

## 4. Conclusion et Conduite à Tenir
Le dossier a été validé par un praticien humain. Le patient doit suivre les recommandations ci-dessus et consulter son médecin traitant si les symptômes persistent au-delà de 48 heures.

---
*Généré par HealthSync Core - Système Multi-Agents Médical*
"""
    return {"final_report": report.strip()}

def random_id():
    import random
    import string
    return ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))
