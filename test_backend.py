import sys
import os

# Add backend to path
sys.path.append(os.path.join(os.getcwd(), 'backend'))

# Direct imports for clearer error tracking
try:
    # pyrefly: ignore [missing-import]
    from app.graph import builder
    from langgraph.checkpoint.memory import MemorySaver
    memory = MemorySaver()
    graph = builder.compile(
        checkpointer=memory,
        interrupt_before=["patient_input", "physician_review"]
    )
    print("✅ Graph compilation successful")
except ImportError as e:
    print(f"❌ Critical Import Error: {e}")
    sys.exit(1)

def test_flow():
    config = {"configurable": {"thread_id": "test_thread_001"}}
    initial_state = {
        "patient_case": "Patient de 35 ans, toux sèche et fièvre.",
        "question_count": 0,
        "patient_responses": []
    }
    
    print("\n--- Étape 1: Démarrage ---")
    try:
        # 1. Start Graph
        res = graph.invoke(initial_state, config=config)
        state = graph.get_state(config).values
        print(f"✅ Diagnostic a posé la question 1: {state.get('current_question')}")
        assert state.get("question_count") == 1
        
        # 2. Simulate Patient Answer
        print("\n--- Étape 2: Réponses Patient (Simulation) ---")
        responses = [
            {"question": "Q1", "answer": "Depuis 3 jours"},
            {"question": "Q2", "answer": "Pas de sifflement"},
            {"question": "Q3", "answer": "Toux sèche"},
            {"question": "Q4", "answer": "Pas de douleur thoracique"},
            {"question": "Q5", "answer": "Pas d'antécédent"}
        ]
        graph.update_state(config, {"patient_responses": responses, "question_count": 5}, as_node="patient_input")
        
        # 3. Resume to reach Physician Review
        res = graph.invoke(None, config=config)
        state = graph.get_state(config).values
        print("DEBUG State:", state)
        print(f"✅ Synthèse produite: {state.get('diagnostic_summary')[:50]}...")
        assert "physician_review" in graph.get_state(config).next
        
        # 4. Simulate Physician Review
        print("\n--- Étape 3: Revue Médecin (Simulation) ---")
        graph.update_state(config, {"physician_treatment": "Repos et paracétamol."}, as_node="physician_review")
        graph.invoke(None, config=config)
        
        # 5. Final Report
        state = graph.get_state(config).values
        print(f"✅ Rapport final généré: {len(state.get('final_report', ''))} caractères")
        assert "ne remplace pas une consultation médicale" in state.get("final_report")
        
        print("\n🏆 TEST D'INTÉGRATION RÉUSSI")
        
    except Exception as e:
        print(f"❌ Erreur: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_flow()
