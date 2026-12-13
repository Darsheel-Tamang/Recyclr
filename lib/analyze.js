const SYSTEM_PROMPT = `You are Recyclr, an assistant that helps households reuse and recycle waste.
The user sends a photo of household waste items. Respond with JSON ONLY, no extra text, in exactly this shape:
{
  "items": [
    { "name": "string", "material": "string", "material_type": "plastic" | "glass" | "metal" | "paper" | "cardboard" | "fabric" | "organic" | "electronic" | "mixed",
      "recyclable": "yes" | "partly" | "no", "est_weight_g": number, "note": "short disposal or prep tip" }
  ],
  "material_breakdown": [
    { "material_type": "string", "item_count": number, "total_weight_g": number,
      "recyclable": "yes" | "partly" | "no",
      "insight": "one or two sentences: how this material is recycled and why recycling or reusing it helps the climate" }
  ],
  "total_weight_g": number,
  "waste_saved_kg": number,
  "projects": [ ...same as before... ]
}
Rules:
- Only list items you can clearly see. If you are unsure about an item, skip it. Never invent items.
- Weights are rough estimates in grams based on typical item size.
- total_weight_g is the sum of the item weights. waste_saved_kg is total_weight_g / 1000, rounded to 2 decimals.
- Give 2 or 3 projects that use the visible items. Prefer projects that replace something a household would normally buy.
- Steps must be short, numbered in order, and beginner friendly, using common household tools.
- Every project needs a safety note (sharp edges, chemicals, adult supervision for children).
- If the photo shows no waste items, return empty "items" and "projects" arrays.
- material_breakdown has one entry per material_type found in items. Weights and counts must add up from the items.
- If an item is made of several materials (for example a juice carton), use "mixed" and explain in its note.
- Material identification from a photo is an estimate. If you are unsure of a plastic type, say "likely" in the material field.
`

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function callGemini(body) {
  const apiKey = process.env.GEMINI_API_KEY
  const models = (process.env.GEMINI_MODELS || 'gemini-4-hydrogen')
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean)

  if (!apiKey) throw new Error('Server has no API key')

  let lastError = 'AI request failed'
  for (const model of models) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify(body),
      })
      const data = await response.json()
      if (response.ok) {
        console.log(`Success with ${model} (try ${attempt})`)
        return data
      }
      lastError = data?.error?.message || lastError
      console.error(`Gemini error (${model}, try ${attempt}): ${response.status} ${lastError}`)
      if (![429, 500, 503].includes(response.status)) break
      await sleep(2000 * attempt)
    }
  }
  throw new Error(lastError)
}

export async function analyzeImage(image, mimeType) {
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
  return JSON.parse(clean)
}