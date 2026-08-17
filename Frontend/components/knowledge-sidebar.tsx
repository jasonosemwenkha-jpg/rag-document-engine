'use client'

import { useRef, useState } from 'react'
import {
  Cpu,
  Database,
  FileText,
  LoaderCircle,
  Trash2,
  Upload,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatBytes, type KnowledgeFile } from '@/lib/rag-types'

interface KnowledgeSidebarProps {
  files: KnowledgeFile[]
  onAddFiles: (files: File[]) => void
  onRemoveFile: (id: string) => void
}

export function KnowledgeSidebar({
  files,
  onAddFiles,
  onRemoveFile,
}: KnowledgeSidebarProps) {
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const accept = (list: FileList | null) => {
    if (!list) return
    const valid = Array.from(list).filter(
      (f) => f.name.endsWith('.pdf') || f.name.endsWith('.txt'),
    )
    if (valid.length) onAddFiles(valid)
  }

  const indexedCount = files.filter((f) => f.status === 'indexed').length
  const totalChunks = files.reduce((sum, f) => sum + (f.chunks ?? 0), 0)

  return (
    <aside className="flex h-full w-full flex-col gap-4 overflow-hidden border-border bg-sidebar p-4 md:w-80 md:border-r lg:w-96">
      {/* Brand */}
      <div className="flex items-center gap-2.5">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary/15 text-primary ring-1 ring-primary/25">
          <Database className="size-4.5" strokeWidth={2.25} />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold tracking-tight">RAG Engine</p>
          <p className="font-mono text-[11px] text-muted-foreground">
            vector knowledge base
          </p>
        </div>
      </div>

      {/* Upload zone */}
      <div>
        <h2 className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Upload Knowledge Base
        </h2>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragging(false)
            accept(e.dataTransfer.files)
          }}
          className={cn(
            'group flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border px-4 py-7 text-center transition-all duration-200 hover:border-primary/50 hover:bg-primary/5',
            dragging && 'border-primary/70 bg-primary/10',
          )}
        >
          <span
            className={cn(
              'flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground transition-all duration-200 group-hover:bg-primary/15 group-hover:text-primary',
              dragging && 'bg-primary/15 text-primary',
            )}
          >
            <Upload className="size-4.5" />
          </span>
          <span className="text-sm font-medium text-foreground">
            Drop files or click to browse
          </span>
          <span className="font-mono text-[11px] text-muted-foreground">
            PDF · TXT — up to 25 MB
          </span>
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.txt"
          multiple
          className="hidden"
          onChange={(e) => {
            accept(e.target.files)
            e.target.value = ''
          }}
        />
      </div>

      {/* File list */}
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Documents
          </h2>
          <span className="font-mono text-[11px] text-muted-foreground">
            {files.length} files
          </span>
        </div>
        <div className="scrollbar-thin -mr-1 flex-1 space-y-2 overflow-y-auto pr-1">
          {files.length === 0 && (
            <p className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
              No documents indexed yet.
            </p>
          )}
          {files.map((file) => (
            <FileRow key={file.id} file={file} onRemove={onRemoveFile} />
          ))}
        </div>
      </div>

      {/* Status footer */}
      <div className="space-y-2 border-t border-border pt-3">
        <StatusBadge
          icon={<Database className="size-3.5" />}
          label="ChromaDB"
          value="Connected"
          tone="success"
        />
        <StatusBadge
          icon={<Cpu className="size-3.5" />}
          label="Embeddings"
          value="text-embedding-3-large"
          tone="neutral"
        />
        <div className="flex items-center justify-between px-1 pt-1 font-mono text-[11px] text-muted-foreground">
          <span>{indexedCount} indexed</span>
          <span>{totalChunks.toLocaleString()} chunks</span>
        </div>
      </div>
    </aside>
  )
}

function FileRow({
  file,
  onRemove,
}: {
  file: KnowledgeFile
  onRemove: (id: string) => void
}) {
  const busy = file.status === 'uploading' || file.status === 'embedding'
  return (
    <div className="group rounded-lg border border-border bg-card px-3 py-2.5 transition-colors hover:border-primary/40">
      <div className="flex items-start gap-2.5">
        <span
          className={cn(
            'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md text-[10px] font-semibold',
            file.kind === 'pdf'
              ? 'bg-destructive/15 text-destructive'
              : 'bg-primary/15 text-primary',
          )}
        >
          {file.kind === 'pdf' ? (
            <FileText className="size-4" />
          ) : (
            file.kind.toUpperCase()
          )}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[13px] font-medium">{file.name}</p>
            <button
              type="button"
              onClick={() => onRemove(file.id)}
              aria-label={`Remove ${file.name}`}
              className="shrink-0 text-muted-foreground opacity-0 transition hover:text-destructive group-hover:opacity-100"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
          <div className="mt-0.5 flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
            <span>{formatBytes(file.size)}</span>
            {file.status === 'indexed' && file.chunks != null && (
              <>
                <span className="text-border">·</span>
                <span>{file.chunks} chunks</span>
              </>
            )}
            {busy && (
              <>
                <span className="text-border">·</span>
                <span className="flex items-center gap-1 text-primary">
                  <LoaderCircle className="size-3 animate-spin" />
                  {file.status === 'uploading' ? 'uploading' : 'embedding'}
                </span>
              </>
            )}
          </div>
          {busy && (
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-300 ease-out"
                style={{ width: `${file.progress}%` }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function StatusBadge({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode
  label: string
  value: string
  tone: 'success' | 'neutral'
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2">
      <span className="flex items-center gap-2 text-xs text-muted-foreground">
        <span className="text-foreground/70">{icon}</span>
        {label}
      </span>
      <span
        className={cn(
          'flex items-center gap-1.5 font-mono text-[11px]',
          tone === 'success' ? 'text-success' : 'text-foreground/80',
        )}
      >
        {tone === 'success' && (
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-success/60" />
            <span className="relative inline-flex size-2 rounded-full bg-success" />
          </span>
        )}
        {value}
      </span>
    </div>
  )
}
