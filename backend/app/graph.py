from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import MemorySaver
from app.state import MedicalState
from app.nodes.supervisor import supervisor
from app.nodes.patient_input import patient_input
from app.nodes.diagnostic_agent import diagnostic_agent
from app.nodes.physician_review import physician_review
from app.nodes.report_agent import report_agent

def build_graph():
    builder = StateGraph(MedicalState)

    builder.add_node("supervisor", supervisor)
    builder.add_node("patient_input", patient_input)
    builder.add_node("diagnostic_agent", diagnostic_agent)
    builder.add_node("physician_review", physician_review)
    builder.add_node("report_agent", report_agent)

    builder.add_edge(START, "supervisor")

    builder.add_conditional_edges(
        "supervisor",
        lambda state: state["next"],
        {
            "diagnostic_agent": "diagnostic_agent",
            "patient_input": "patient_input",
            "physician_review": "physician_review",
            "report_agent": "report_agent",
            "FINISH": END
        }
    )

    builder.add_edge("diagnostic_agent", "supervisor")
    builder.add_edge("patient_input", "supervisor")
    builder.add_edge("physician_review", "supervisor")
    builder.add_edge("report_agent", "supervisor")

    # Interrompre le graphe avant l'input du patient et avant l'avis du médecin
    # PAS de checkpointer ici, pour être compatible avec LangGraph Studio
    graph = builder.compile(
        interrupt_before=["patient_input", "physician_review"]
    )
    return builder, graph

# Instance du graphe
builder, graph = build_graph()
