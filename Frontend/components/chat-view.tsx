'use client'

import { useEffect, useRef, useState } from 'react'
import { LoaderCircle, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { ChatMessage } from '@/lib/rag-types'
import { MessageBubble } from '@/components/message-bubble'

interface ChatViewProps {
  messages: ChatMessage[]
  isLoading: boolean
  onSend: (text: string) => void
}

const SUGGESTIONS = [
  'How does the async ingestion pipeline work?',
  'What changed in the latest release?',
  'Summarize revenue growth for 2025.',
]

export function ChatView({ messages, isLoading, onSend }: ChatViewProps) {
  const [value, setValue] = useState('')
  const feedRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    feedRef.current?.scrollTo({
      top: feedRef.current.scrollHeight,
      behavior: 'smooth',
    })
  }, [messages])

  const submit = () => {
    const text = value.trim()
    if (!text || isLoading) return
    onSend(text)
    setValue('')
  }

  return (
    <main className="flex h-full min-w-0 flex-1 flex-col bg-background">
      {/* Header */}
      <header className="flex items-center justify-between gap-4 border-b border-border px-5 py-3.5">
        <div className="min-w-0">
          <h1 className="truncate text-[15px] font-semibold tracking-tight text-balance">
            Async Document Ingestion &amp; RAG Engine
          </h1>
          <p className="font-mono text-[11px] text-muted-foreground">
            retrieval-augmented generation over your knowledge base
          </p>
        </div>
        <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-1 font-mono text-[11px] font-medium text-primary">
          <span className="size-1.5 rounded-full bg-primary" />
          FastAPI Backend
        </span>
      </header>

      {/* Feed */}
      <div
        ref={feedRef}
        className="scrollbar-thin flex-1 space-y-6 overflow-y-auto px-4 py-6 sm:px-6"
      >
        <div className="mx-auto w-full max-w-3xl space-y-6">
          {messages.map((m) => (
            <MessageBubble key={m.id} message={m} />
          ))}
        </div>
      </div>

      {/* Input bar */}
      <div className="border-t border-border bg-background/80 px-4 py-3.5 backdrop-blur sm:px-6">
        <div className="mx-auto w-full max-w-3xl">
          {messages.length <= 2 && (
            <div className="mb-2.5 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => !isLoading && onSend(s)}
                  className="rounded-full border border-border bg-card px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          <div
            className={cn(
              'flex items-end gap-2 rounded-2xl border border-border bg-card p-2 transition-colors focus-within:border-primary/50',
            )}
          >
            <textarea
              rows={1}
              value={value}
              onChange={(e) => {
                setValue(e.target.value)
                e.target.style.height = 'auto'
                e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`
              }}
              onKeyDown={(e) => {
                if (
                  e.key === 'Enter' &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing &&
                  e.keyCode !== 229
                ) {
                  e.preventDefault()
                  submit()
                }
              }}
              placeholder="Ask a question about your documents..."
              className="max-h-40 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            <Button
              size="icon-lg"
              onClick={submit}
              disabled={isLoading || !value.trim()}
              aria-label="Send message"
              className="rounded-xl"
            >
              {isLoading ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}
            </Button>
          </div>
          <p className="mt-2 text-center font-mono text-[10px] text-muted-foreground">
            Answers are grounded in retrieved chunks · Enter to send · Shift+Enter for
            newline
          </p>
        </div>
      </div>
    </main>
  )
}
