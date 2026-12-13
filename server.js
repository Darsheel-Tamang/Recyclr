import 'dotenv/config'
import express from 'express'
import { analyzeImage } from './lib/analyze.js'

const app = express()
app.use(express.json({ limit: '20mb' }))

app.post('/api/analyze', async (req, res) => {
  try {
      const { image, mimeType, avoid } = req.body
    if (!image) return res.status(400).json({ error: 'No image received' })
   res.json(await analyzeImage(image, mimeType, avoid))
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.message || 'Could not analyze the photo' })
  }
})

app.listen(3001, () => console.log('Recyclr server running on http://localhost:3001'))