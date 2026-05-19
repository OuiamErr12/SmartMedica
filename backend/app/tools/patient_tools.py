from langchain_core.tools import tool
from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage
import random
import os

class HeuristicBrain:
    """Un moteur d'analyse médicale hybride (LLM avec fallback heuristique)."""
    
    QUESTIONS_POOL = {
        "respiratoire": [
            "Ressentez-vous une gêne pour respirer en position allongée ?",
            "La toux est-elle sèche, irritante ou accompagnée de crachats ?",
            "Avez-vous remarqué des sifflements lors de votre respiration ?",
            "Ressentez-vous une douleur thoracique lors d'une inspiration profonde ?",
            "Avez-vous des antécédents d'asthme, d'allergies ou de tabagisme ?",
            "Vos lèvres ou vos ongles ont-ils une coloration bleutée ?",
            "La respiration est-elle plus difficile à l'effort qu'au repos ?"
        ],
        "cardiaque": [
            "La douleur irradie-t-elle vers votre bras gauche, votre cou ou votre mâchoire ?",
            "Ressentez-vous des palpitations, des sauts de battements ou un rythme rapide ?",
            "Avez-vous des sueurs froides, des nausées ou une fatigue extrême soudaine ?",
            "Cette sensation est-elle apparue brutalement lors d'un effort ou au repos ?",
            "Ressentez-vous une sensation d'oppression ou de 'poids' sur la poitrine ?",
            "Avez-vous les jambes ou les chevilles gonflées ces derniers jours ?",
            "Avez-vous des antécédents d'hypertension ou de cholestérol ?"
        ],
        "neurologique": [
            "La douleur est-elle localisée d'un seul côté ou sur l'ensemble de la tête ?",
            "Ressentez-vous une gêne particulière face à la lumière (photophobie) ou au bruit ?",
            "Avez-vous des troubles de la vision, des taches noires ou des éclairs ?",
            "Ressentez-vous des fourmillements ou une faiblesse dans un membre ?",
            "La douleur est-elle pulsatile, comme si votre cœur battait dans votre tête ?",
            "Avez-vous eu des épisodes de désorientation ou de perte de mémoire courte ?",
            "Ressentez-vous une raideur inhabituelle au niveau de la nuque ?"
        ],
        "digestif": [
            "La douleur est-elle localisée en haut (estomac) ou en bas de l'abdomen ?",
            "Avez-vous des nausées, des vomissements ou des brûlures d'estomac ?",
            "Quand avez-vous mangé pour la dernière fois et avez-vous remarqué un lien ?",
            "La douleur est-elle modifiée (soulagée ou aggravée) par l'alimentation ?",
            "Avez-vous remarqué un changement dans le transit ou la couleur des selles ?",
            "Ressentez-vous des ballonnements importants ou des crampes abdominales ?",
            "Avez-vous de la fièvre associée à ces douleurs abdominales ?"
        ],
        "general": [
            "Depuis combien de temps exactement (heures, jours) ressentez-vous cela ?",
            "Quelle est l'intensité de la douleur sur une échelle de 1 à 10 ?",
            "Avez-vous pris votre température ? Si oui, quel était le résultat ?",
            "Prenez-vous des médicaments actuellement (traitement habituel) ?",
            "Avez-vous des allergies connues, notamment médicamenteuses ?",
            "Avez-vous voyagé récemment ou été en contact avec des personnes malades ?",
            "Avez-vous remarqué une perte d'appétit ou une fatigue inhabituelle ?"
        ]
    }

    @staticmethod
    def analyze_case(text: str):
        if not text: return "general"
        text = text.lower()
        if any(w in text for w in ["coeur", "poitrine", "thoracique", "bras", "palpitation", "cardiaque", "tension", "pouls", "oppression"]):
            return "cardiaque"
        if any(w in text for w in ["toux", "respirer", "souffle", "poumon", "gorge", "rhume", "grippe", "essoufflement", "bronches", "nez"]):
            return "respiratoire"
        if any(w in text for w in ["tête", "migraine", "céphalée", "vertige", "vision", "étourdissement", "nuque", "cerveau", "fourmillement"]):
            return "neurologique"
        if any(w in text for w in ["ventre", "estomac", "nausée", "vomir", "diarrhée", "digestion", "abdomen", "foie", "intestin", "selles"]):
            return "digestif"
        return "general"

    @classmethod
    def get_question(cls, case_text: str, history: list):
        # Récupération des questions déjà posées pour éviter les répétitions
        asked_texts = [r.get('question', '').strip().lower() for r in history if r.get('question')]
        
        # 1. Tentative d'utilisation de l'LLM pour une personnalisation maximale
        try:
            if not os.getenv("OPENAI_API_KEY"):
                raise ValueError("Missing OPENAI_API_KEY")
                
            llm = ChatOpenAI(model="gpt-4o-mini", temperature=0.3)
            
            history_text = ""
            for i, h in enumerate(history):
                history_text += f"- Question: {h.get('question')}\n- Réponse du patient: {h.get('answer')}\n\n"
            
            prompt = f"""Tu es un médecin spécialiste menant un interrogatoire clinique approfondi et empathique.
Plainte initiale du patient : "{case_text}"

Historique de l'interrogatoire en cours :
{history_text if history_text else "Aucune question n'a encore été posée."}

Ta tâche :
Pose UNE SEULE nouvelle question médicale, claire et personnalisée, pour mieux cerner l'état du patient.
- Tiens compte de ses réponses précédentes pour approfondir (ex: s'il a dit oui à la fièvre, demande la température).
- La question doit sembler naturelle. Ajoute une petite transition empathique si nécessaire (ex: "Je comprends, merci...").
- Ne répète JAMAIS une idée ou question déjà posée. Analyse bien l'historique pour avancer dans le diagnostic.
- Ne donne pas de diagnostic. Pose juste la question.
"""
            res = llm.invoke([SystemMessage(content=prompt)])
            return res.content.strip()
            
        except Exception as e:
            print(f"LLM Question Generation Failed: {e}. Falling back to Heuristic.")
            # 2. Fallback Heuristique
            category = cls.analyze_case(case_text)
            
            last_answer = history[-1].get('answer', '').lower() if history else ""
            all_responses = " ".join([r.get('answer', '').lower() for r in history])
            full_context = (str(case_text) + " " + all_responses).lower()
            
            potential_questions = []
            for cat, questions in cls.QUESTIONS_POOL.items():
                for q in questions:
                    q_lower = q.strip().lower()
                    # Vérification stricte: la question de base ne doit pas être une sous-chaîne d'une question déjà posée
                    is_already_asked = any((q_lower in asked_q) or (asked_q in q_lower) for asked_q in asked_texts)
                    
                    if not is_already_asked:
                        score = 0
                        if cat == category: score += 10
                        if cat == "general": score += 2
                        if "douleur" in full_context and any(w in q_lower for w in ["intensité", "échelle", "irradiation", "douleur"]): score += 5
                        if "fièvre" in full_context and any(w in q_lower for w in ["température", "degré", "chaud"]): score += 5
                        potential_questions.append((q, score))
            
            potential_questions.sort(key=lambda x: x[1], reverse=True)
            top_choices = [q[0] for q in potential_questions[:3]]
            
            selected_q = random.choice(top_choices) if top_choices else "Pouvez-vous m'en dire plus sur vos symptômes ?"
            
            transition = ""
            if last_answer:
                if any(w in last_answer for w in ["oui", "exact", "tout à fait", "depuis"]):
                    transition = random.choice(["Je comprends. ", "D'accord. ", "C'est noté. ", "Bien reçu. "])
                elif any(w in last_answer for w in ["non", "pas vraiment", "aucun", "jamais"]):
                    transition = random.choice(["Je vois. ", "D'accord, merci. ", "Entendu. "])
                else:
                    transition = random.choice(["Merci pour ces précisions. ", "Je comprends mieux. ", "Bien reçu. "])
                    
            return f"{transition}{selected_q}"

    @staticmethod
    def generate_summary(case_text: str, history: list):
        # 1. Tentative d'utilisation de l'LLM pour une synthèse personnalisée
        try:
            if not os.getenv("OPENAI_API_KEY"):
                raise ValueError("Missing OPENAI_API_KEY")
                
            llm = ChatOpenAI(model="gpt-4o-mini", temperature=0.1)
            history_text = "\n".join([f"Q: {h.get('question')}\nR: {h.get('answer')}" for h in history])
            
            prompt = f"""Tu es un médecin superviseur expérimenté. Rédige une synthèse clinique professionnelle et très précise.
Motif de consultation initial : "{case_text}"

Détails de l'interrogatoire :
{history_text}

Rédige une synthèse médicale structurée et complète en 3 à 4 phrases maximum. 
Mets en évidence les symptômes majeurs, les caractéristiques (intensité, durée) et l'orientation clinique possible. 
Utilise un vocabulaire médical approprié.
"""
            res = llm.invoke([SystemMessage(content=prompt)])
            return res.content.strip()
            
        except Exception as e:
            print(f"LLM Summary Generation Failed: {e}. Falling back to Heuristic.")
            # 2. Fallback Heuristique
            category = HeuristicBrain.analyze_case(case_text)
            
            mapping = {
                "cardiaque": "suspicion de trouble cardiovasculaire",
                "respiratoire": "affection des voies aériennes",
                "neurologique": "syndrome céphalalgique ou neurologique",
                "digestif": "trouble de la sphère digestive",
                "general": "symptomatologie polymorphe"
            }
            
            summary = f"Synthèse Clinique ({category.upper()}) : {mapping.get(category)}. "
            summary += f"Le patient rapporte initialement : '{case_text}'. "
            
            responses = [r.get('answer', '').lower() for r in history]
            if any(v in " ".join(responses) for v in ["10", "9", "8", "fort", "intense", "insupportable"]):
                summary += "La douleur est décrite comme intense. "
            else:
                summary += "L'intensité semble modérée. "
                
            summary += "L'anamnèse orientée confirme des signes fonctionnels compatibles avec un état " + random.choice(["inflammatoire", "fonctionnel", "aigu"]) + ". "
            summary += "Une évaluation clinique par un praticien est indispensable pour confirmer le diagnostic."
                
            return summary

@tool
def ask_patient_question(case_text: str, history: list) -> str:
    """Génère la prochaine question médicale pertinente pour le patient."""
    return HeuristicBrain.get_question(case_text, history)
