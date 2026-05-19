import os
import httpx
from mcp import ClientSession
from mcp.client.sse import sse_client
from dotenv import load_dotenv
import asyncio

load_dotenv()
MCP_SERVER_URL = os.getenv("MCP_SERVER_URL", "http://localhost:8001")

async def get_medical_reference(symptom: str) -> str:
    """Client MCP pour interroger la base de connaissances médicale."""
    try:
        url = f"{MCP_SERVER_URL}/sse"
        async with sse_client(url) as streams:
            async with ClientSession(streams[0], streams[1]) as session:
                await session.initialize()
                result = await session.call_tool("medical_reference_lookup", arguments={"symptom": symptom})
                if result.content and len(result.content) > 0:
                    first_content = result.content[0]
                    if hasattr(first_content, "text"):
                        return first_content.text
                    elif isinstance(first_content, dict) and "text" in first_content:
                        return first_content["text"]
                    else:
                        return str(first_content)
                return "Référence médicale introuvable."
    except Exception as e:
        return f"Information MCP non disponible pour le moment (Erreur: {str(e)})"
