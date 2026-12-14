import { useState, useEffect, useRef, ChangeEvent } from 'react'
import { BookOpen, Upload, Trash2, FileText } from 'lucide-react'
import './ReferencePanel.css'

interface RefDoc { name: string; sentences: number }

interface ReferencePanelProps {
  apiBase: string
  category: string
}

export default function ReferencePanel({ apiBase, category }: ReferencePanelProps) {
  const [docs, setDocs] = useState<RefDoc[]>([])
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const fetchRefs = async () => {
    try {
      const res = await fetch(`${apiBase}/api/references?category=${encodeURIComponent(category)}`)
      const data = await res.json()
      setDocs(data.documents || [])
    } catch { /* backend not running yet */ }
  }

  useEffect(() => { fetchRefs() }, [category])

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('category', category)
      await fetch(`${apiBase}/api/reference`, { method: 'POST', body: fd })
      await fetchRefs()
    } catch { /* silent */ }
    setUploading(false)
    if (fileRef.current) fileRef.current.value = ''
  }

  const handleClear = async () => {
    try {
      await fetch(`${apiBase}/api/references?category=${encodeURIComponent(category)}`, { method: 'DELETE' })
      setDocs([])
    } catch { /* silent */ }
  }

  return (
    <div className="ref-panel">
      <div className="ref-header">
        <h3 className="ref-title"><BookOpen size={16} /> Reference Documents</h3>
        <span className="ref-hint">
          References stay on this document type and are not shared with the other pages.
        </span>
      </div>

      <div className="ref-body">
        <div className="ref-list">
          {docs.length === 0 ? (
            <p className="ref-empty">No reference documents uploaded.</p>
          ) : (
            docs.map((doc, i) => (
              <div key={i} className="ref-doc">
                <FileText size={13} />
                <span className="ref-doc-name">{doc.name}</span>
                <span className="ref-doc-meta">{doc.sentences} sentences</span>
              </div>
            ))
          )}
        </div>
        <div className="ref-actions">
          <button className="ref-btn" onClick={() => fileRef.current?.click()} disabled={uploading}>
            <Upload size={13} /> {uploading ? 'Uploading...' : 'Add Reference'}
          </button>
          {docs.length > 0 && (
            <button className="ref-btn ref-btn--danger" onClick={handleClear}>
              <Trash2 size={13} /> Clear All
            </button>
          )}
          <input ref={fileRef} type="file" accept=".pdf,.docx,.doc,.txt" onChange={handleUpload} hidden />
        </div>
      </div>
    </div>
  )
}
