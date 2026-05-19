import os
import json
from mcp.server.fastmcp import FastMCP
from pydantic import BaseModel

# Configuration du serveur MCP
mcp = FastMCP("MedicalKnowledgeServer", port=8001)

# Fichier de données simulées
DATA_FILE = os.path.join(os.path.dirname(__file__), "data", "knowledge.json")

def load_knowledge():
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    return {}

@mcp.tool()
def medical_reference_lookup(symptom: str) -> str:
    """
    Recherche basique dans la base de connaissances médicale simplifiée.
    """
    knowledge = load_knowledge()
    symptom_lower = symptom.lower()
    
    # Recherche simple par mot-clé
    for key, info in knowledge.items():
        if key in symptom_lower or symptom_lower in key:
            return f"Référence pour '{key}' : {info}"
            
    return "Aucune recommandation spécifique trouvée pour ces symptômes. Orientations générales conseillées."

@mcp.tool()
def calculate_bmi(weight_kg: float, height_m: float) -> str:
    """
    Calcule l'IMC à partir du poids et de la taille.
    """
    if height_m <= 0:
        return "Taille invalide."
    bmi = weight_kg / (height_m ** 2)
    category = "Poids normal"
    if bmi < 18.5:
        category = "Insuffisance pondérale"
    elif bmi >= 25 and bmi < 30:
        category = "Surpoids"
    elif bmi >= 30:
        category = "Obésité"
        
    return f"IMC: {bmi:.1f} ({category})"

if __name__ == "__main__":
    # Démarrage du serveur MCP en SSE
    mcp.run(transport="sse")
