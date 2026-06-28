from embeddings import collection
from llm import generate_answer

def generate_flashcards():

    docs=collection.get()

    context="\n".join(docs["documents"])

    prompt=f"""

Create 15 flashcards.

Format

Q:

A:

Context

{context}

"""

    return generate_answer(prompt)