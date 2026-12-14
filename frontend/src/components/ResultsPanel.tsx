import type { PlagiarismResult, AppState } from '../types'
import SimilarityGauge from './SimilarityGauge'
import { AlertTriangle, CheckCircle, FileText, ArrowRight } from 'lucide-react'
import './ResultsPanel.css'

interface ResultsPanelProps {
  result: PlagiarismResult | null
  appState: AppState
  fileName: string | null
}

function getTypeLabel(type: string) {
  switch (type) {
    case 'exact': return 'Exact'
    case 'near-exact': return 'Near-exact'
    case 'semantic': return 'Semantic'
    default: return type
  }
}

function getTypeClass(type: string) {
  switch (type) {
    case 'exact': return 'tag--exact'
    case 'near-exact': return 'tag--near'
    case 'semantic': return 'tag--semantic'
    default: return ''
  }
}

function getSeverity(score: number) {
  if (score <= 15) return { label: 'Low similarity', cls: 'sev--low' }
  if (score <= 35) return { label: 'Moderate similarity, review recommended', cls: 'sev--moderate' }
  if (score <= 60) return { label: 'High similarity, attention required', cls: 'sev--high' }
  return { label: 'Very high similarity', cls: 'sev--critical' }
}

export default function ResultsPanel({ result, appState, fileName }: ResultsPanelProps) {
  if (appState === 'checking') {
    return (
      <div className="results-panel">
        <div className="card results-card">
          <div className="loading-state">
            <span className="loader" />
            <p className="loading-text">Analyzing document...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!result) return null

  const severity = getSeverity(result.overallScore)

  return (
    <div className="results-panel">
      <div className="card results-card">
        <div className="card-header">
          <h2 className="card-title">Results</h2>
          {fileName && <span className="file-badge">{fileName}</span>}
        </div>

        <div className={`sev-banner ${severity.cls}`}>
          {result.overallScore > 35 ? <AlertTriangle size={16} /> : <CheckCircle size={16} />}
          <span>{severity.label}</span>
        </div>

        <div className="overview">
          <SimilarityGauge score={result.overallScore} />
          <div className="stats">
            <div className="stat">
              <span className="stat-label">Exact match</span>
              <span className="stat-val stat-val--danger">{result.exactMatchPercent}%</span>
            </div>
            <div className="stat">
              <span className="stat-label">Semantic match</span>
              <span className="stat-val stat-val--warning">{result.semanticMatchPercent}%</span>
            </div>
            <div className="stat">
              <span className="stat-label">Original</span>
              <span className="stat-val stat-val--success">{result.originalPercent}%</span>
            </div>
            <hr className="stat-divider" />
            <div className="stat">
              <span className="stat-label">Sentences checked</span>
              <span className="stat-val">{result.totalSentences}</span>
            </div>
            <div className="stat">
              <span className="stat-label">Flagged</span>
              <span className="stat-val stat-val--danger">{result.flaggedSentences}</span>
            </div>
          </div>
        </div>

        {result.matches.length > 0 && (
          <div className="matches-section">
            <h3 className="matches-heading">Detected matches ({result.matches.length})</h3>
            <div className="matches-list">
              {result.matches.map((match, i) => (
                <div key={i} className="match-card">
                  <div className="match-header">
                    <span className={`tag ${getTypeClass(match.type)}`}>{getTypeLabel(match.type)}</span>
                    <span className="match-pct">{match.similarity}%</span>
                  </div>
                  <div className="match-comparison">
                    <div className="match-block match-block--src">
                      <span className="match-label">Your text</span>
                      <p>{match.sourceText}</p>
                    </div>
                    <div className="match-arrow"><ArrowRight size={14} /></div>
                    <div className="match-block match-block--ref">
                      <span className="match-label">Matched with</span>
                      <p>{match.matchedText}</p>
                    </div>
                  </div>
                  <p className="match-source">Source: {match.source}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
