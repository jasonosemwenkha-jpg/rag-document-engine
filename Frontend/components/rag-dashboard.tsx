'use client'

import { useCallback, useState } from 'react'
import {
  type ChatMessage,
  type KnowledgeFile,
} from '@/lib/rag-types'
import { KnowledgeSidebar } from '@/components/knowledge-sidebar'
import { ChatView } from '@/components/chat-view'

let idSeq = 100
const nextId = () => `id-${idSeq++}`

export function RagDashboard() {
  const [files, setFiles] = useState<KnowledgeFile[]>([])
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)

  // 1. Handle Real File Ingestion
  const addFiles = useCallback(async (incoming: File[]) => {
    for (const f of incoming) {
      const fileId = nextId()
      const newFile: KnowledgeFile = {
        id: fileId,
        name: f.name,
        size: f.size,
        kind: f.name.endsWith('.pdf') ? 'pdf' : 'txt',
        progress: 10,
        status: 'uploading',
      }

      setFiles((prev) => [newFile, ...prev.filter((item) => item.name !== f.name)])

      const formData = new FormData()
      formData.append('file', f)

      try {
        const res = await fetch('http://192.168.50.16:8000/ingest', {
          method: 'POST',
          body: formData,
        })

        if (!res.ok) {
          throw new Error(`Upload failed with status ${res.status}`)
        }

        const data = await res.json()

        setFiles((prev) =>
          prev.map((item) =>
            item.id === fileId
              ? {
                  ...item,
                  progress: 100,
                  status: 'indexed',
                  chunks: data.chunks_added || 12,
                }
              : item
          )
        )
      } catch (err) {
        console.error('File ingestion error:', err)
        setFiles((prev) =>
          prev.map((item) =>
            item.id === fileId
              ? { ...item, status: 'error' }
              : item
          )
        )
      }
    }
  }, [])

  // 2. Handle Document Deletion
  const deleteFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id))
  }, [])

  // 3. Handle Question & Retrieval
  const send = useCallback(async (text: string) => {
    const userMsg: ChatMessage = {
      id: nextId(),
      role: 'user',
      content: text,
    }

    const pendingId = nextId()
    const pendingMsg: ChatMessage = {
      id: pendingId,
      role: 'assistant',
      content: '',
      pending: true,
    }

    setMessages((prev) => [...prev, userMsg, pendingMsg])
    setIsLoading(true)

    try {
      const res = await fetch(`http://192.168.50.16:8000/query?question=${encodeURIComponent(text)}`, {
        method: 'POST',
      })

      if (!res.ok) {
        throw new Error(`Server returned status ${res.status}`)
      }

      const data = await res.json()

      let finalAnswer = ''
      let finalSources: string[] = []

      if (typeof data === 'string') {
        finalAnswer = data
      } else if (data && typeof data === 'object') {
        finalAnswer = data.answer || data.response || data.output || JSON.stringify(data)
        finalSources = Array.isArray(data.sources) ? data.sources : []
      }

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === pendingId
            ? {
                ...msg,
               content: finalAnswer || 'No response text found.',
citations: finalSources.map((src, idx) => ({
  id: `cit-${idx}`,
  source: src,
  chunk: '',
  score: 1.0,
})),
pending: false,
              }
            : msg
        )
      )
    } catch (err) {
      console.error('Query failed:', err)
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === pendingId
            ? {
                ...msg,
                content: 'Error: Failed to connect to FastAPI backend.',
                pending: false,
              }
            : msg
        )
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

 return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground">
      <KnowledgeSidebar
        files={files}
        onAddFiles={addFiles}
        onRemoveFile={deleteFile}
      />
      <ChatView
        messages={messages}
        isLoading={isLoading}
        onSend={send}
      />
    </div>
  )
}