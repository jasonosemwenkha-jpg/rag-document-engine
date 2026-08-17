export type IngestStatus = 'uploading' | 'embedding' | 'indexed' | 'error'

export interface KnowledgeFile {
  id: string
  name: string
  size: number
  kind: 'pdf' | 'txt'
  progress: number
  status: IngestStatus
  chunks?: number
}

export interface Citation {
  id: string
  source: string
  page?: number
  chunk: string
  score: number
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  citations?: Citation[]
  sources?: string[]
  pending?: boolean
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${Number.parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

export const INITIAL_FILES: KnowledgeFile[] = [
  {
    id: 'f1',
    name: 'annual-report-2025.pdf',
    size: 4_812_000,
    kind: 'pdf',
    progress: 100,
    status: 'indexed',
    chunks: 214,
  },
  {
    id: 'f2',
    name: 'engineering-handbook.pdf',
    size: 1_640_000,
    kind: 'pdf',
    progress: 100,
    status: 'indexed',
    chunks: 96,
  },
  {
    id: 'f3',
    name: 'release-notes.txt',
    size: 38_400,
    kind: 'txt',
    progress: 100,
    status: 'indexed',
    chunks: 12,
  },
]

export const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    role: 'user',
    content: 'What was the total revenue in 2025 and how did it compare to the prior year?',
  },
  {
    id: 'm2',
    role: 'assistant',
    content:
      'Total revenue for fiscal year 2025 reached $482.6M, a 27% increase over the $380.1M reported in 2024. Growth was driven primarily by the enterprise segment, which expanded 41% year over year, while net retention held steady at 118%.',
    citations: [
      {
        id: 'c1',
        source: 'annual-report-2025.pdf',
        page: 12,
        score: 0.94,
        chunk:
          'Total revenue for the fiscal year ended December 31, 2025 was $482.6 million, compared to $380.1 million in the prior fiscal year, an increase of 27%.',
      },
      {
        id: 'c2',
        source: 'annual-report-2025.pdf',
        page: 14,
        score: 0.88,
        chunk:
          'Enterprise revenue grew 41% year over year, reflecting continued adoption of our platform among large organizations and a net revenue retention rate of 118%.',
      },
      {
        id: 'c3',
        source: 'annual-report-2025.pdf',
        page: 9,
        score: 0.81,
        chunk:
          'Management attributes the majority of top-line growth to expansion within existing enterprise accounts rather than new logo acquisition.',
      },
    ],
  },
]

const SAMPLE_ANSWERS: Omit<ChatMessage, 'id' | 'role'>[] = [
  {
    content:
      'Based on the indexed documents, the deployment pipeline uses asynchronous ingestion workers that push embeddings to ChromaDB in batches of 64. Each batch is retried up to three times with exponential backoff before being routed to a dead-letter queue for manual review.',
    citations: [
      {
        id: 'r1',
        source: 'engineering-handbook.pdf',
        page: 47,
        score: 0.91,
        chunk:
          'Ingestion workers process documents asynchronously, embedding chunks in batches of 64 and writing vectors to the ChromaDB collection with automatic retries.',
      },
      {
        id: 'r2',
        source: 'engineering-handbook.pdf',
        page: 48,
        score: 0.83,
        chunk:
          'Failed batches are retried with exponential backoff; after three attempts the payload is moved to a dead-letter queue for operator inspection.',
      },
    ],
  },
  {
    content:
      'The release notes indicate that vector search latency was reduced by 38% in the latest version through HNSW index tuning, and a new re-ranking stage was added to improve citation relevance for long-form queries.',
    citations: [
      {
        id: 'r3',
        source: 'release-notes.txt',
        score: 0.89,
        chunk:
          'v2.4.0 — Reduced average vector search latency by 38% via HNSW parameter tuning (ef_search=128). Added optional cross-encoder re-ranking stage.',
      },
      {
        id: 'r4',
        source: 'engineering-handbook.pdf',
        page: 51,
        score: 0.76,
        chunk:
          'Re-ranking applies a cross-encoder to the top-k candidates returned by the vector store, reordering them before they are passed to the language model.',
      },
    ],
  },
]

export function makeAssistantReply(index: number): Omit<ChatMessage, 'id' | 'role'> {
  return SAMPLE_ANSWERS[index % SAMPLE_ANSWERS.length]
}
