import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import InputPanel from '../components/InputPanel'
import ReferencePanel from '../components/ReferencePanel'
import ResultsPanel from '../components/ResultsPanel'
import { getCategory } from '../data/categories'
import { reviewDraft } from '../lib/documentReview'
import type { AppState, PlagiarismResult } from '../types'
import './CheckPage.css'

const API_BASE = 'http://localhost:8000'

export default function CheckPage() {
  const { categoryId } = useParams()
  const category = getCategory(categoryId)

  const [appState, setAppState] = useState<AppState>('idle')
  const [result, setResult] = useState<PlagiarismResult | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [draft, setDraft] = useState('')

  useEffect(() => {
    document.title = category ? `${category.title} · PlagioGuard` : 'PlagioGuard'
    setAppState('idle')
    setResult(null)
    setFileName(null)
    setError(null)
    setDraft('')
  }, [categoryId])

  if (!category) {
    return (
      <main className="check-page">
        <div className="intro">
          <h1>Page not found</h1>
          <p>That document type is not part of PlagioGuard.</p>
          <Link to="/" className="back-home">Back to home</Link>
        </div>
      </main>
    )
  }

  const stats = reviewDraft(category.id, draft)

  const handleCheck = async (text: string, file: File | null) => {
    setAppState('checking')
    setError(null)
    if (file) setFileName(file.name)

    try {
      const formData = new FormData()
      formData.append('category', category.id)
      if (file) {
        formData.append('file', file)
      } else {
        formData.append('text', text)
      }

      const response = await fetch(`${API_BASE}/api/check`, {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`)
      }

      const data = await response.json()

      const parsedResult: PlagiarismResult = {
        overallScore: data.overall_score,
        exactMatchPercent: data.exact_match_percent,
        semanticMatchPercent: data.semantic_match_percent,
        originalPercent: data.original_percent,
        totalSentences: data.total_sentences,
        flaggedSentences: data.flagged_sentences,
        matches: data.matches.map((m: {
          source_text: string
          matched_text: string
          similarity: number
          match_type: 'exact' | 'near-exact' | 'semantic'
          source: string
        }) => ({
          sourceText: m.source_text,
          matchedText: m.matched_text,
          similarity: m.similarity,
          type: m.match_type,
          source: m.source,
        })),
      }

      setResult(parsedResult)
      setAppState('done')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Check failed'
      setError(
        message.includes('Failed to fetch')
          ? 'Cannot connect to the backend. Make sure the Python server is running on port 8000.'
          : message
      )
      setAppState('idle')
    }
  }

  const handleReset = () => {
    setAppState('idle')
    setResult(null)
    setFileName(null)
    setError(null)
    setDraft('')
  }

  return (
    <main className="check-page">
      <header className="intro">
        <p className="check-kicker">{category.navLabel}</p>
        <h1>{category.title}</h1>
        <p>{category.guidance}</p>
      </header>

      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="error-dismiss" type="button">&times;</button>
        </div>
      )}

      <section className="review-card">
        <h2>What this page reviews</h2>
        <ul>
          {category.focus.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        {stats.length > 0 && (
          <dl className="review-stats">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
                <p>{stat.note}</p>
              </div>
            ))}
          </dl>
        )}
      </section>

      {appState === 'idle' && (
        <ReferencePanel key={category.id} apiBase={API_BASE} category={category.id} />
      )}

      <div className={`content-area ${appState !== 'idle' ? 'content-area--split' : ''}`}>
        <InputPanel
          key={category.id}
          onCheck={handleCheck}
          appState={appState}
          onReset={handleReset}
          placeholder={category.placeholder}
          onDraftChange={setDraft}
        />
        {(appState === 'checking' || appState === 'done') && (
          <ResultsPanel result={result} appState={appState} fileName={fileName} />
        )}
      </div>
    </main>
  )
}
