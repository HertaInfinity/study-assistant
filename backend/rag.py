def build_prompt(question, results):

    docs = results["documents"][0]
    meta = results["metadatas"][0]

    context = ""

    for text, m in zip(docs, meta):
        context += f"""
Page {m['page']}

{text}

"""

    prompt = f"""
You are an AI Study Assistant.

Answer ONLY using the context below.

{context}

Question:
{question}

If the answer is not present in the context, say:
"I couldn't find that information in the uploaded document."

Answer:
"""

    return prompt