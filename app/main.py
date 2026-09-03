import os
import shutil
from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.ingestion import process_pdf
from app.rag import answer_query

app = FastAPI(title="RAG Engine API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "RAG Engine API is running!"}

@app.post("/ingest")
async def ingest_pdf(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")

    os.makedirs("./data", exist_ok=True)
    file_path = os.path.join("./data", file.filename)

    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        chunks_count = process_pdf(file_path)
        return {
            "message": f"Successfully ingested {file.filename}",
            "filename": file.filename,
            "chunks_added": chunks_count
        }
    except Exception as e:
        print(f"Error during ingestion: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/query")
async def query_endpoint(question: str):
    try:
        result = answer_query(question)
        if isinstance(result, dict):
            return result
        return {"answer": str(result), "sources": []}
    except Exception as e:
        print(f"Error during query: {e}")
        raise HTTPException(status_code=500, detail=str(e))