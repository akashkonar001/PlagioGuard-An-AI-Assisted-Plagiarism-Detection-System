import { useEffect, useState, useRef, DragEvent, ChangeEvent } from 'react'
import { Upload, FileText, Type, X, Search, RotateCcw } from 'lucide-react'
import type { AppState } from '../types'
import './InputPanel.css'

interface InputPanelProps {
  onCheck: (text: string, file: File | null) => void
  appState: AppState
  onReset: () => void
  placeholder?: string
  onDraftChange?: (text: string) => void
}

export default function InputPanel({
  onCheck,
  appState,
  onReset,
  placeholder = 'Paste the text you want to check...',
  onDraftChange,
}: InputPanelProps) {
  const [activeTab, setActiveTab] = useState<'upload' | 'paste'>('upload')
  const [text, setText] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = (e: DragEvent) => { e.preventDefault(); setDragOver(true) }
  const handleDragLeave = () => setDragOver(false)

  const handleDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile && isAccepted(droppedFile)) setFile(droppedFile)
  }

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0]
    if (selected && isAccepted(selected)) setFile(selected)
  }

  const isAccepted = (f: File) => {
    const ext = f.name.split('.').pop()?.toLowerCase()
    return ['pdf', 'docx', 'doc', 'txt'].includes(ext || '')
  }

  const removeFile = () => {
    setFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const canCheck =
    appState === 'idle' &&
    ((activeTab === 'upload' && file !== null) ||
     (activeTab === 'paste' && text.trim().length > 20))

  const handleSubmit = () => {
    if (!canCheck) return
    if (activeTab === 'upload' && file) onCheck('', file)
    else onCheck(text, null)
  }

  useEffect(() => {
    if (!onDraftChange) return
    if (activeTab === 'paste') {
      onDraftChange(text)
      return
    }
    if (file && file.name.toLowerCase().endsWith('.txt')) {
      file.text().then(onDraftChange).catch(() => onDraftChange(''))
      return
    }
    onDraftChange('')
  }, [activeTab, text, file, onDraftChange])

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0

  return (
    <div className={`input-panel ${appState !== 'idle' ? 'input-panel--compact' : ''}`}>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Submit Document</h2>
          {appState === 'done' && (
            <button className="btn-icon" onClick={onReset} title="New check">
              <RotateCcw size={15} />
            </button>
          )}
        </div>

        <div className="tabs">
          <button
            className={`tab ${activeTab === 'upload' ? 'tab--active' : ''}`}
            onClick={() => setActiveTab('upload')}
            disabled={appState !== 'idle'}
          >
            <Upload size={15} /> Upload File
          </button>
          <button
            className={`tab ${activeTab === 'paste' ? 'tab--active' : ''}`}
            onClick={() => setActiveTab('paste')}
            disabled={appState !== 'idle'}
          >
            <Type size={15} /> Paste Text
          </button>
        </div>

        {activeTab === 'upload' && (
          <div className="tab-content">
            {!file ? (
              <div
                className={`drop-zone ${dragOver ? 'drop-zone--active' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={24} color="var(--clr-muted)" />
                <p className="drop-zone-text">
                  Drop a file here or <span className="drop-zone-link">browse</span>
                </p>
                <p className="drop-zone-hint">PDF, DOCX, or TXT</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.doc,.txt"
                  onChange={handleFileSelect}
                  hidden
                />
              </div>
            ) : (
              <div className="file-preview">
                <div className="file-preview-info">
                  <FileText size={18} />
                  <div>
                    <p className="file-name">{file.name}</p>
                    <p className="file-size">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
                {appState === 'idle' && (
                  <button className="btn-icon" onClick={removeFile}>
                    <X size={15} />
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'paste' && (
          <div className="tab-content">
            <textarea
              className="text-input"
              placeholder={placeholder}
              value={text}
              onChange={e => setText(e.target.value)}
              disabled={appState !== 'idle'}
              rows={10}
            />
            <div className="text-meta">
              <span>{wordCount} {wordCount === 1 ? 'word' : 'words'}</span>
            </div>
          </div>
        )}

        <button
          className="btn-check"
          onClick={handleSubmit}
          disabled={!canCheck}
        >
          {appState === 'checking' ? (
            <><span className="spinner" /> Analyzing...</>
          ) : appState === 'done' ? (
            <>Check Complete</>
          ) : (
            <><Search size={16} /> Check for Plagiarism</>
          )}
        </button>
      </div>
    </div>
  )
}
