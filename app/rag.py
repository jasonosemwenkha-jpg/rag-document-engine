import os
import re
import traceback
from dotenv import load_dotenv

load_dotenv()

from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

# Vector DB & Embeddings
embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
vector_db = Chroma(
    persist_directory="./chroma_db",
    embedding_function=embeddings
)

retriever = vector_db.as_retriever(search_kwargs={"k": 5})

# Groq LLM
groq_key = os.getenv("GROQ_API_KEY")
llm = ChatGroq(
    model="qwen/qwen3.6-27b",
    temperature=0.2,
    groq_api_key=groq_key
)

prompt_template = ChatPromptTemplate.from_messages([
    ("system", "You are an accurate academic assistant. Provide a direct, clear answer using ONLY the provided context. Do not include your internal thinking or scratchpad notes. Context: {context}"),
    ("human", "{question}")
])

chain = prompt_template | llm | StrOutputParser()

def answer_query(question: str):
    try:
        docs = retriever.invoke(question)
        context_text = "\n\n".join([doc.page_content for doc in docs]) if docs else "No relevant context found."
        
        sources = []
        for doc in docs:
            raw_src = doc.metadata.get("source", "Lecture Notes")
            clean_name = os.path.basename(raw_src)
            if clean_name not in sources:
                sources.append(clean_name)

        response = chain.invoke({
            "context": context_text,
            "question": question
        })

        clean_answer = re.sub(r"<think>.*?</think>", "", response, flags=re.DOTALL).strip()

        return {
            "answer": clean_answer,
            "sources": sources
        }
    except Exception as e:
        print("\n=== ERROR OCCURRED IN RAG ===")
        traceback.print_exc()
        print("=============================\n")
        raise e