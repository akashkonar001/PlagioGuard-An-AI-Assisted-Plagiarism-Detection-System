export interface MatchDetail {
  sourceText: string
  matchedText: string
  similarity: number
  type: 'exact' | 'near-exact' | 'semantic'
  source: string
}

export interface PlagiarismResult {
  overallScore: number
  exactMatchPercent: number
  semanticMatchPercent: number
  originalPercent: number
  matches: MatchDetail[]
  totalSentences: number
  flaggedSentences: number
}

export type AppState = 'idle' | 'checking' | 'done'
