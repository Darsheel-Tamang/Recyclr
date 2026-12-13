import 'dotenv/config'
import express from 'express'

const app = express()
app.use(express.json({ limit: '20mb' }))

const API_KEY = process.env.GEMINI_API_KEY
const MODELS = (process.env.GEMINI_MODELS || 'gemini-4-hydrogen')
  .split(',')
  .map((m) => m.trim())
  .filter(Boolean)

const SYSTEM_PROMPT = `You are Recyclr, an assistant that helps households reuse and recycle waste.
The user sends a photo of household waste items. Respond with JSON ONLY, no extra text, in exactly this shape:
{
  "items": [
    { "name": "string", "material": "string", "recyclable": "yes" | "partly" | "no", "est_weight_g": number, "note": "short disposal or prep tip" }
  ],
  "total_weight_g": number,
  "waste_saved_kg": number,
  "projects": [
    { "title": "string", "difficulty": "Easy" | "Medium" | "Hard", "time": "string",
      "materials_used": ["string"], "extra_tools": ["string"],
      "steps": ["string"], "safety": "string" }
  ]
}
Rules:
- Only list items you can clearly see. If you are unsure about an item, skip it. Never invent items.
- Weights are rough estimates in grams based on typical item size.
- total_weight_g is the sum of the item weights. waste_saved_kg is total_weight_g / 1000, rounded to 2 decimals.
- Give 2 or 3 projects that use the visible items. Prefer projects that replace something a household would normally buy.
- Steps must be short, numbered in order, and beginner friendly, using common household tools.
- Every project needs a safety note (sharp edges, chemicals, adult supervision for children).
- If the photo shows no waste items, return empty "items" and "projects" arrays.`

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function callGemini(body) {
  let lastError = 'AI request failed'
  for (const model of MODELS) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': API_KEY },
        body: JSON.stringify(body),
      })
      const data = await response.json()
      if (response.ok) {
        console.log(`Success with ${model} (try ${attempt})`)
        return data
      }
      lastError = data?.error?.message || lastError
      console.error(`Gemini error (${model}, try ${attempt}): ${response.status} ${lastError}`)
      // Busy or rate limited: wait and retry. Any other error: skip to the next model.
      if (![429, 500, 503].includes(response.status)) break
      await sleep(2000 * attempt)
    }
  }
  throw new Error(lastError)
}

app.post('/api/analyze', async (req, res) => {
  try {
    const { image, mimeType } = req.body
    if (!image) return res.status(400).json({ error: 'No image received' })
    if (!API_KEY) return res.status(500).json({ error: 'Server has no API key' })

    const data = await callGemini({
      system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [
        {
          parts: [
            { text: 'Analyze the waste items in this photo.' },
            { inline_data: { mime_type: mimeType || 'image/jpeg', data: image } },
          ],
        },
      ],
      generationConfig: { responseMimeType: 'application/json' },
    })

    const parts = data?.candidates?.[0]?.content?.parts || []
    const text = parts.filter((p) => !p.thought).map((p) => p.text || '').join('')
    const clean = text.replace(/```json|```/g, '').trim()
    res.json(JSON.parse(clean))
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.message || 'Could not analyze the photo' })
  }
})

app.listen(3001, () => console.log('Recyclr server running on http://localhost:3001'))