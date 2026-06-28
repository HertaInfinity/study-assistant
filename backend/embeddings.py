from sentence_transformers import SentenceTransformer

model = SentenceTransformer(
    "all-MiniLM-L6-v2"
)

def create_embedding(text):

    return model.encode(text).tolist()

import chromadb

client = chromadb.PersistentClient(
    path="chroma_db"
)

collection = client.get_or_create_collection(
    name="documents"
)

def index_chunks(chunks):

    for chunk in chunks:

        embedding=create_embedding(
            chunk["text"]
        )

        collection.add(

            ids=[str(chunk["id"])],

            embeddings=[embedding],

            documents=[chunk["text"]],

            metadatas=[

                {
                    "page":chunk["page"],
                    "source": chunk.get("source", "")
                }

            ]
        )

def search_chunks(query, top_k=5):
    query_embedding = create_embedding(query)

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=top_k
    )

    return results

