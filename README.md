# ♻️ Recyclr

**Snap your household waste. Get something useful to make.**

Recyclr is a mobile-friendly web app that uses AI to turn everyday waste into reuse and recycling projects. Take a photo of the items you were about to throw away, and Recyclr tells you what they are, whether they can be recycled, roughly how much they weigh, and what you can make from them, with step-by-step instructions.

Built for a 1-day hackathon. Theme: **AI for climate change**.

🔗 **Live demo:** [PASTE VERCEL LINK HERE]

## The problem

Most households throw away items that could be reused, then buy new things to replace them. Every item reused avoids a purchase, and every avoided purchase avoids the emissions that came with making it. [ADD ONE REAL STATISTIC ABOUT HOUSEHOLD WASTE, WITH ITS SOURCE]

## What it does

1. The user uploads or takes a photo of household waste.
2. The AI identifies each item, its material, whether it is recyclable (yes / partly / no), and an estimated weight.
3. The app suggests 2-3 projects using those items, each with materials, tools, difficulty, time, step-by-step instructions, and a safety note.
4. It shows an estimate of the waste diverted, in kg.

> All weights and savings are **estimates** based on typical item sizes, not measurements.

## Screenshots

[ADD 2-3 SCREENSHOTS: upload screen, results, project steps]

## How it works

```
Browser (React)  →  /api/analyze  →  Gemini vision model  →  JSON  →  Browser
```

- **Frontend:** React + Vite. The photo is resized in the browser (max 1024 px) before upload to keep requests small and fast.
- **Backend:** one small function that holds the API key (never exposed to the browser), sends the photo to Google Gemini, and returns structured JSON.
- **AI prompt:** lives in `lib/analyze.js`. It forces a fixed JSON format and tells the model to list only items it can clearly see.
- **Reliability:** the backend retries when the model is busy and can fall back to a second model.
- **No database.** Nothing is stored, and photos are not saved.

## Tech stack

React, Vite, JavaScript, Node.js, Express (local server), Vercel serverless function (deployment), Google Gemini API, GitHub.

## Run it locally

You need [Node.js](https://nodejs.org) (LTS) and a free Gemini API key from [Google AI Studio](https://aistudio.google.com).

```bash
git clone https://github.com/[YOUR-USERNAME]/Recyclr.git
cd Recyclr
npm install
```

Create a file named `.env` in the project root (see `.env.example`):

```
GEMINI_API_KEY=your-key-here
GEMINI_MODELS=model-name-1,model-name-2
```

Then start the two parts in **two separate terminals**:

```bash
npm run dev      # the app, at http://localhost:5173
node server.js   # the AI server, at http://localhost:3001
```

Never commit your `.env` file. It is listed in `.gitignore`.

## Project structure

```
Recyclr/
├── api/analyze.js     # Vercel serverless function (production)
├── lib/analyze.js     # AI prompt and Gemini call (shared)
├── server.js          # Local development server
├── src/
│   ├── App.jsx        # Main UI and logic
│   ├── App.css        # Styling
│   └── mockData.js    # Sample result used for design and as a demo backup
├── .env.example       # Example environment variables
└── vite.config.js     # Dev proxy from /api to the local server
```

## Limitations and honest notes

- Weights and waste-saved numbers are rough estimates from a photo.
- The AI can misidentify items in dark, blurry, or crowded photos.
- Recycling rules differ by city, so check what your local facility accepts.
- Project ideas include safety notes, but children should be supervised.
- We use a free AI tier, so heavy use may hit rate limits.

## What's next

- Local recycling center and drop-off information (starting with [CITY])
- Nepali language support
- Saved projects and a community gallery
- A running total of waste diverted over time

## Team

| Name | Role |
|---|---|
| Darsheel Ghalan Tamang | Builder / AI integration |
| [NAME] | Prompt and AI quality |
| [NAME] | UI and design |
| [NAME] | Pitch and research |

## Progress log

- [DATE] Idea, repo, and Vite + React setup
- [DATE] UI built with mock data
- [DATE] Real AI connected (Gemini vision)
- [DATE] Deployed on Vercel