from embeddings import collection
from llm import generate_answer

def generate_quiz():

    docs=collection.get()

    context="\n".join(docs["documents"])

    prompt=f"""

Generate 10 MCQs.

Format:

Question

A)

B)

C)

D)

Correct Answer

Context

{context}

"""

    return generate_answer(prompt)