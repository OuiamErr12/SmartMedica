from langchain_core.tools import tool
import asyncio
import threading
from app.tools.mcp_client import get_medical_reference

def _run_async(coro):
    result = None
    exception = None
    def worker():
        nonlocal result, exception
        try:
            result = asyncio.run(coro)
        except Exception as e:
            exception = e
    t = threading.Thread(target=worker)
    t.start()
    t.join()
    if exception:
        raise exception
    return result

@tool
def recommend_interim_care(summary: str, symptoms: str) -> str:
    """Génère une recommandation intermédiaire prudente basée sur les symptômes.
    Ne pose JAMAIS de diagnostic définitif."""
    import os
    
    # Appel de la base de connaissances médicale via MCP
    try:
        mcp_ref = _run_async(get_medical_reference(symptoms))
    except Exception:
        mcp_ref = "Information MCP non disponible."
        
    # Tentative de personnalisation via LLM
    try:
        if not os.getenv("OPENAI_API_KEY"):
            raise ValueError("Missing API KEY")
            
        from langchain_openai import ChatOpenAI
        from langchain_core.messages import SystemMessage
        
        llm = ChatOpenAI(model="gpt-4o-mini", temperature=0.1)
        prompt = f"""Tu es un médecin superviseur qui donne des recommandations de premiers secours ou d'attente (interim care).
Ne pose JAMAIS de diagnostic définitif. Sois prudent et professionnel.

Symptômes initiaux : {symptoms}
Synthèse clinique : {summary}
Information de référence (MCP) : {mcp_ref}

Rédige une courte recommandation de conduite à tenir (en 2 phrases maximum) totalement personnalisée pour le patient en attendant un avis médical.
"""
        res = llm.invoke([SystemMessage(content=prompt)])
        return f"Recommandation personnalisée : {res.content.strip()}"
        
    except Exception as e:
        print(f"LLM Interim Care Failed: {e}")
        if mcp_ref and not mcp_ref.startswith("Information MCP non disponible"):
            return f"Recommandation intermédiaire : {mcp_ref}"
        return "Recommandation intermédiaire : Repos recommandé, évitement des efforts et bonne hydratation."
