'use client'
import { RagDashboard } from '@/components/rag-dashboard'

export default function Page() {// 1. Function to upload PDF to FastAPI
const handleFileUpload = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await fetch("http://127.0.0.1:8000/ingest", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    console.log("Upload Success:", data);
  } catch (err) {
    console.error("Upload Failed:", err);
  }
};

// 2. Function to ask a question to FastAPI
const handleSendMessage = async (queryText: string) => {
  try {
    const res = await fetch(`http://127.0.0.1:8000/query?question=${encodeURIComponent(queryText)}`, {
      method: "POST",
    });
    const data = await res.json();
    console.log("RAG Answer:", data.answer);
    console.log("Sources:", data.sources);
  } catch (err) {
    console.error("Query Failed:", err);
  }
};
  return <RagDashboard />
}
