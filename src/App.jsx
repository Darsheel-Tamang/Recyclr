import { useState } from 'react'
import './App.css'
import { mockResult } from './mockData'

export default function App() {
  const [image, setImage] = useState(null)
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [selected, setSelected] = useState(null)
  const [error, setError] = useState('')

function handleFile(e) {
  const f = e.target.files[0]
  if (!f) return
  setFile(f)
  setImage(URL.createObjectURL(f))
  setResult(null)
  setSelected(null)
  setError('')
}

async function analyze() {
  setLoading(true)
  setError('')
  try {
    const base64 = await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result.split(',')[1])
      reader.onerror = () => reject(new Error('Could not read the photo'))
      reader.readAsDataURL(file)
    })

    const res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: base64, mimeType: file.type }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Request failed')
    setResult(data)
  } catch (err) {
    console.error(err)
    setError('Something went wrong. Please try again.')
  } finally {
    setLoading(false)
  }
}

  return (
    <div className="app">
      <h1>♻️ Recyclr</h1>
      <p className="tagline">Snap your household waste. Get something useful to make.</p>

      <label className="upload">
        {image ? <img src={image} alt="Your items" /> : <span>📷 Tap to upload a photo</span>}
        <input type="file" accept="image/*" onChange={handleFile} hidden />
      </label>

      {image && !result && (
        <button className="primary" onClick={analyze} disabled={loading}>
          {loading ? 'Analyzing...' : 'Analyze my items'}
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

          <h2>Project ideas</h2>
          {result.projects.map((p, i) => (
            <div className="card clickable" key={i} onClick={() => setSelected(selected === i ? null : i)}>
              <h3>{p.title}</h3>
              <p>{p.difficulty} · {p.time}</p>
              {selected === i && (
                <div>
                  <p><strong>Uses:</strong> {p.materials_used.join(', ')}</p>
                  <p><strong>Tools:</strong> {p.extra_tools.join(', ')}</p>
                  <ol>{p.steps.map((s, j) => <li key={j}>{s}</li>)}</ol>
                  <p className="warning">⚠️ {p.safety}</p>
                </div>
              )}
            </div>
          ))}
        </>
      )}
    </div>
  )
}