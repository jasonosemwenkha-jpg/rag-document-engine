'use client'

import { Sparkles, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ChatMessage } from '@/lib/rag-types'
import { SourceCitations } from '@/components/source-citations'

export function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user'

  return (
    <div
      className={cn(
        'flex animate-in gap-3 fade-in-0 slide-in-from-bottom-2 duration-300',
        isUser && 'flex-row-reverse',
      )}
    >
      <div
        className={cn(
          'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ring-1',
          isUser
            ? 'bg-secondary text-secondary-foreground ring-border'
            : 'bg-primary/15 text-primary ring-primary/25',
        )}
      >
        {isUser ? (
          <User className="size-4" />
        ) : (
          <Sparkles className="size-4" strokeWidth={2.25} />
        )}
      </div>

      <div className={cn('min-w-0 max-w-[85%]', isUser && 'flex flex-col items-end')}>
        <div
          className={cn(
            'rounded-2xl border px-4 py-3 text-[14px] leading-relaxed',
            isUser
              ? 'rounded-tr-sm border-transparent bg-primary text-primary-foreground'
              : 'rounded-tl-sm border-border bg-card text-card-foreground',
          )}
        >
          {message.pending ? (
            <ThinkingDots />
          ) : (
            <p className="whitespace-pre-wrap text-pretty">{message.content}</p>
          )}

          {!isUser && message.citations && message.citations.length > 0 && (
            <SourceCitations citations={message.citations} />
          )}
        </div>
      </div>
    </div>
  )
}

function ThinkingDots() {
  return (
    <span className="flex items-center gap-2 text-muted-foreground">
      <span className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="size-1.5 animate-bounce rounded-full bg-primary"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </span>
      <span className="font-mono text-xs">retrieving context…</span>
    </span>
  )
}
