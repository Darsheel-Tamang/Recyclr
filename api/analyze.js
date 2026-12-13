import { analyzeImage } from '../lib/analyze.js'

export const config = { maxDuration: 60 }

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' })
  try {
    const { image, mimeType } = req.body || {}
    if (!image) return res.status(400).json({ error: 'No image received' })
    res.status(200).json(await analyzeImage(image, mimeType))
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.message || 'Could not analyze the photo' })
  }
}