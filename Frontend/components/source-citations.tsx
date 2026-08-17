'use client'

import { useState } from 'react'
import { ChevronDown, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Citation } from '@/lib/rag-types'

export function SourceCitations({ citations }: { citations: Citation[] }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="mt-3 border-t border-border/70 pt-2.5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronDown
          className={cn(
            'size-3.5 transition-transform duration-200',
            open && 'rotate-180',
          )}
        />
        Sources &amp; Citations
        <span className="rounded-full bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
          {citations.length}
        </span>
      </button>

      <div
        className={cn(
          'grid transition-all duration-300 ease-out',
          open ? 'mt-2.5 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="space-y-2">
            {citations.map((c, i) => (
              <div
                key={c.id}
                className="rounded-lg border border-border bg-background/60 p-3 transition-colors hover:border-primary/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-1.5 text-xs font-medium">
                    <FileText className="size-3.5 shrink-0 text-primary" />
                    <span className="truncate">{c.source}</span>
                    {c.page != null && (
                      <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                        p.{c.page}
                      </span>
                    )}
                  </span>
                  <ScoreBadge score={c.score} rank={i + 1} />
                </div>
                <p className="mt-2 border-l-2 border-primary/40 pl-2.5 font-mono text-[11px] leading-relaxed text-muted-foreground">
                  {c.chunk}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function ScoreBadge({ score, rank }: { score: number; rank: number }) {
  const strong = score >= 0.9
  const medium = score >= 0.8
  return (
    <span
      className={cn(
        'flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-medium',
        strong
          ? 'bg-success/15 text-success'
          : medium
            ? 'bg-primary/15 text-primary'
            : 'bg-muted text-muted-foreground',
      )}
    >
      <span className="opacity-60">#{rank}</span>
      {score.toFixed(2)}
    </span>
  )
}
