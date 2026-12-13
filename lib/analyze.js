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
      "insight": "one or two sentences on how this material is recycled and why recycling or reusing it helps the climate" }
  ],
  "total_weight_g": number,
  "waste_saved_kg": number,
  "projects": [
    { "title": "string", "difficulty": "Easy" | "Medium" | "Hard", "time": "string",
      "overview": "2 or 3 sentences explaining what you will make, why it is useful, and how it works",
      "materials_used": ["string"], "extra_tools": ["string"],
      "steps": ["string"], "tips": ["string"], "safety": "string",
      "youtube_query": "a short YouTube search phrase for a tutorial of this project" }
  ]
}
Rules:
- Only list items you can clearly see. If you are unsure about an item, skip it. Never invent items.
- Weights are rough estimates in grams based on typical item size.
- total_weight_g is the sum of the item weights. waste_saved_kg is total_weight_g / 1000, rounded to 2 decimals.
- material_breakdown has one entry per material_type found in items.
- Give 2 or 3 projects that use the visible items. Prefer projects that replace something a household would normally buy.
- NEVER leave any project field empty. materials_used must list the visible items used. extra_tools must list at least one common tool, or "None needed". safety must be a full sentence.
- Give 5 to 8 steps. Each step is 1 or 2 sentences with specific detail such as sizes, amounts, and what to look for. Beginner friendly, using common household tools.
- Give 2 or 3 short tips in "tips" for common mistakes or ways to improve the result.
- youtube_query must be plain words only, like "self watering planter from plastic bottle DIY".
- If the photo shows no waste items, return empty "items", "material_breakdown" and "projects" arrays.`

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

export async function analyzeImage(image, mimeType, avoid = []) {
  const data = await callGemini({
    system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: [
      {
        parts: [
            { text: avoid.length
          ? `Analyze the waste items in this photo. The user did not like these project ideas: ${avoid.join(', ')}. Give 2 or 3 completely different projects, not variations of those.`
          : 'Analyze the waste items in this photo.' },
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