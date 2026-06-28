from fastapi import FastAPI, UploadFile, File, HTTPException
import shutil
import os
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from pdf_processor import extract_text, chunk_pages
from embeddings import index_chunks, collection, search_chunks
from rag import build_prompt
from llm import generate_answer
from summarizer import generate_summary
from quiz import generate_quiz
from flashcards import generate_flashcards

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "Study Assistant Backend Running!"}

@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    # Ensure uploads directory exists
    os.makedirs("uploads", exist_ok=True)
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
    
    # Extract unique source filenames from metadata
    sources = set()
    if "metadatas" in data and data["metadatas"]:
        for meta in data["metadatas"]:
            if meta and "source" in meta:
                sources.add(meta["source"])
            elif meta and "filename" in meta:
                sources.add(meta["filename"])
                
    return {
        "documents": list(sources),
        "total_chunks": len(data["documents"]) if "documents" in data else 0
    }

@app.get("/test-search")
def test_search():
    results = search_chunks("What is machine learning?")
    return results

class ChatRequest(BaseModel):
    question: str

@app.post("/chat")
def chat(request: ChatRequest):
    data = collection.get()
    if not data or not data["documents"]:
        raise HTTPException(status_code=400, detail="No documents uploaded. Please upload a PDF first.")

    results = search_chunks(request.question)

    prompt = build_prompt(
        request.question,
        results
    )

    answer = generate_answer(prompt)

    sources = []
    if results and "documents" in results and len(results["documents"]) > 0:
        docs = results["documents"][0]
        metadata = results["metadatas"][0]

        for doc, meta in zip(docs, metadata):
            sources.append({
                "page": meta.get("page", 0),
                "source": meta.get("source", "Unknown"),
                "text": doc
            })

    return {
        "answer": answer,
        "sources": sources
    }

@app.post("/summary")
def summary():
    data = collection.get()
    if not data or not data["documents"]:
        raise HTTPException(status_code=400, detail="No documents uploaded. Please upload a PDF first.")
        
    return {
        "summary": generate_summary()
    }

@app.post("/quiz")
def quiz():
    data = collection.get()
    if not data or not data["documents"]:
        raise HTTPException(status_code=400, detail="No documents uploaded. Please upload a PDF first.")
        
    return {
        "quiz": generate_quiz()
    }

@app.post("/flashcards")
def flashcards():
    data = collection.get()
    if not data or not data["documents"]:
        raise HTTPException(status_code=400, detail="No documents uploaded. Please upload a PDF first.")
        
    return {
        "flashcards": generate_flashcards()
    }