import { useState, useEffect } from 'react'
import './App.css'

async function toBase64(file) {
  const bitmap = await createImageBitmap(file)
  const max = 1024
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.8).split(',')[1]
}

const loadingMessages = [
  'Looking at your items...',
  'Checking what can be recycled...',
  'Estimating weights...',
  'Thinking up project ideas...',
]

export default function App() {
  const [image, setImage] = useState(null)
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [selected, setSelected] = useState(null)
  const [error, setError] = useState('')
  const [msgIndex, setMsgIndex] = useState(0)
  const [moreLoading, setMoreLoading] = useState(false)

useEffect(() => {
  if (!loading) {
    setMsgIndex(0)
    return
  }
  const id = setInterval(() => {
    setMsgIndex((i) => (i + 1) % loadingMessages.length)
  }, 2500)
  return () => clearInterval(id)
}, [loading])

function reset() {
  setFile(null)
  setImage(null)
  setResult(null)
  setSelected(null)
  setError('')
}

function loadFile(f) {
  if (!f) return
  setFile(f)
  setImage(URL.createObjectURL(f))
  setResult(null)
  setSelected(null)
  setError('')
}

function handleFile(e) {
  loadFile(e.target.files[0])
  e.target.value = ''
}

useEffect(() => {
  function handlePaste(e) {
    const items = e.clipboardData?.items || []
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        loadFile(item.getAsFile())
        e.preventDefault()
        break
      }
    }
  }
  window.addEventListener('paste', handlePaste)
  return () => window.removeEventListener('paste', handlePaste)
}, [])

  async function moreIdeas() {
    if (!file || !result) return
    setMoreLoading(true)
    setError('')
    try {
      const base64 = await toBase64(file)
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: base64,
          mimeType: 'image/jpeg',
          avoid: result.projects.map((p) => p.title),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Request failed')
      setResult((prev) => ({ ...prev, projects: data.projects }))
      setSelected(null)
    } catch (err) {
      console.error(err)
      setError('Could not get new ideas. Please try again.')
    } finally {
      setMoreLoading(false)
    }
  }

  async function analyze() {
    if (!file) return
    setLoading(true)
    setError('')
    try {
      const base64 = await toBase64(file)

      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64, mimeType: 'image/jpeg' }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Request failed')
      setResult(data)
      console.log('RESULT:', data)
    } catch (err) {
      console.error(err)
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <h1 className="brand">
        <img src="/recyclr-logo.png" alt="Recyclr" />
      </h1>
      <p className="headline">Snap it. Sort it. Make it.</p>
      <p className="tagline">Show us your household waste and we will find something fun to build.</p>

      <label className="upload">
        {image ? (
          <img src={image} alt="Your items" />
        ) : (
          <div className="upload-empty">
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
              <circle cx="12" cy="13" r="3.5" />
            </svg>
            <span className="upload-title">Add a photo</span>
            <span className="upload-sub">or paste one with Ctrl+V</span>
          </div>
        )}
        <input type="file" accept="image/*" onChange={handleFile} hidden />
      </label>

      {image && !result && (
        <button className="primary" onClick={analyze} disabled={loading}>
         {loading ? loadingMessages[msgIndex] : 'Analyze my items'}
        </button>
        
      )}
      
      {image && !loading && (
        <button className="btn-add" onClick={reset}>
          + Add another photo
        </button>
      )}

      {error && <p className="error">{error}</p>}

      {result && (
        <>
          <div className="summary">
            Estimated waste diverted: <strong>{result.waste_saved_kg} kg</strong>
          </div>

          <h2>Items found</h2>
          {result.items.map((item, i) => (
            <div className="card" key={i}>
              <h3>{item.name}</h3>
              <p>{item.material} · ~{item.est_weight_g} g (estimated)</p>
              <p>Recyclable: <strong>{item.recyclable}</strong></p>
              <p className="note">{item.note}</p>
            </div>
          ))}

          {result.material_breakdown?.length > 0 && (
  <>
              <h2>Material analysis</h2>
              {result.material_breakdown.map((m, i) => (
                <div className="card" key={i}>
                  <h3>{m.material_type}</h3>
                  <p>{m.item_count} item(s) · ~{m.total_weight_g} g · Recyclable: <strong>{m.recyclable}</strong></p>
                  <p className="note">{m.insight}</p>
                </div>
              ))}
            </>
          )}
          <h2>Project ideas</h2>
{result.projects.map((p, i) => (
  <div className="card clickable" key={i} onClick={() => setSelected(selected === i ? null : i)}>
    <h3>{p.title}</h3>
    <p>{p.difficulty}{p.time ? ` · ${p.time}` : ''}</p>
    {selected === i && (
      <div>
        {p.overview && <p className="note">{p.overview}</p>}
        {p.materials_used?.length > 0 && <p><strong>Uses:</strong> {p.materials_used.join(', ')}</p>}
        {p.extra_tools?.length > 0 && <p><strong>Tools:</strong> {p.extra_tools.join(', ')}</p>}
        <ol>{(p.steps || []).map((s, j) => <li key={j}>{s}</li>)}</ol>
        {p.tips?.length > 0 && (
          <>
            <p><strong>Tips:</strong></p>
            <ul>{p.tips.map((t, j) => <li key={j}>{t}</li>)}</ul>
          </>
        )}
        {p.safety && <p className="warning">{p.safety}</p>}
        {p.youtube_query && (
          <a
            className="btn-video"
            href={`https://www.youtube.com/results?search_query=${encodeURIComponent(p.youtube_query)}`}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
          >
            ▶ Watch tutorials on YouTube
          </a>
        )}
      </div>
    )}
  </div>
))}
          <button className="btn-add" onClick={moreIdeas} disabled={moreLoading}>
            {moreLoading ? 'Finding new ideas...' : '🔄 Show me different ideas'}
          </button>
        </>
      )}
    </div>
  )
}