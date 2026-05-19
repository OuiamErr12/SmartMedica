from langchain_core.messages import BaseMessage, AIMessage
from typing import List, Union

class MockChatOpenAI:
    def __init__(self, model="mock", temperature=0.0):
        self.model = model

    def invoke(self, messages: List[Union[BaseMessage, str]], **kwargs) -> AIMessage:
        # Extraire le contenu du message système ou humain pour décider quoi répondre
        content = ""
        system_content = ""
        system_msg_content = ""
        for m in messages:
            if hasattr(m, "content"):
                if "Tu es un assistant médical qui rédige des rapports structurés" in m.content:
                    system_content = "REPORT"
                elif "Tu es un assistant médical d'orientation clinique" in m.content:
                    system_content = "DIAGNOSTIC"
                    system_msg_content = m.content
                elif "Génère une synthèse clinique" in m.content:
                    system_content = "SUMMARY"
                content = m.content

        if system_content == "DIAGNOSTIC":
            questions = [
                "Pouvez-vous me préciser depuis combien de temps vous ressentez ces symptômes ?",
                "Sur une échelle de 1 à 10, quelle est l'intensité de votre douleur ou gêne ?",
                "Avez-vous remarqué des facteurs qui aggravent ou soulagent ces symptômes ?",
                "Avez-vous d'autres symptômes comme de la fièvre, des frissons ou des nausées ?",
                "Prenez-vous actuellement des médicaments ou avez-vous des antécédents médicaux particuliers ?"
            ]
            # Utiliser question_count du SystemMessage
            import re
            match = re.search(r"déjà posé (\d+) questions", system_msg_content)
            q_idx = int(match.group(1)) if match else 0
            q_idx = q_idx % len(questions)
            
            return AIMessage(content=questions[q_idx])
        
        elif system_content == "SUMMARY":
            return AIMessage(content="Le patient présente des symptômes respiratoires aspécifiques avec une fièvre modérée. Une surveillance est nécessaire.")
        
        elif system_content == "REPORT":
            return AIMessage(content="""⚠️ Ce système ne remplace pas une consultation médicale.

### Rapport Médical Structuré
- **Résumé du cas patient**: Patient présentant des symptômes décrits initialement.
- **Questions posées**: Clarification de la durée et de l'intensité.
- **Synthèse clinique**: État stable nécessitant un avis médical.
- **Avis du médecin**: Validé par le médecin superviseur.
- **Conduite à tenir**: Repos et hydratation.

⚠️ Ce système ne remplace pas une consultation médicale.""")

        return AIMessage(content="Ceci est une réponse simulée (Mock Mode).")
