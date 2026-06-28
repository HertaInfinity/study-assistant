from fastapi import FastAPI, UploadFile, File
import shutil

from pdf_processor import extract_text, chunk_pages
from embeddings import index_chunks, collection
from pydantic import BaseModel
from embeddings import search_chunks
from rag import build_prompt
from llm import generate_answer

app = FastAPI()

@app.get("/")
def home():
    return {"message": "Study Assistant Backend Running!"}


@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):

    path = f"uploads/{file.filename}"

    with open(path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    pages = extract_text(path)

    chunks = chunk_pages(pages)

    for chunk in chunks:
        chunk["source"] = file.filename

    index_chunks(chunks)

    return {
        "message": "Indexed successfully",
        "filename": file.filename,
        "pages": len(pages),
        "chunks": len(chunks)
    }

@app.get("/documents")
def documents():
    data = collection.get()

    return {
        "documents": len(data["documents"])
    }

from embeddings import search_chunks

@app.get("/test-search")
def test_search():
    results = search_chunks("What is machine learning?")
    return results

class ChatRequest(BaseModel):
    question: str

@app.post("/chat")
def chat(request: ChatRequest):

    results = search_chunks(request.question)

    prompt = build_prompt(
        request.question,
        results
    )

    answer = generate_answer(prompt)

    sources = []

    docs = results["documents"][0]
    metadata = results["metadatas"][0]

    for doc, meta in zip(docs, metadata):
        sources.append({
            "page": meta["page"],
            "text": doc
        })

    return {
        "answer": answer,
        "sources": sources
    }