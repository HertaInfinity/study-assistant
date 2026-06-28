from embeddings import collection
from llm import generate_answer

def generate_summary():
    docs = collection.get()

    context = "\n\n".join(docs["documents"])

    prompt = f"""
Summarize the document.

Include:
- Key ideas
- Important concepts
- Definitions
- Formulae (if any)

Document:
{context}
"""

    return generate_answer(prompt)