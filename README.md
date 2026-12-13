# Recyclr

**Snap it. Sort it. Make it.**

Recyclr is a mobile-friendly web app that uses AI to turn everyday waste into reuse and recycling projects. Take a photo of the items you were about to throw away, and Recyclr tells you what they are, what they are made of, whether they can be recycled, roughly how much they weigh, and what you can make from them, with step-by-step instructions and video tutorials.

Built for the **Trinity Hackathon**. Theme: **AI for climate change**.

**Live demo:** https://recyclr-ashen.vercel.app/

## The problem

Most households throw away items that could be reused, then buy new things to replace them. Every item reused avoids a purchase, and every avoided purchase avoids the emissions that came with making it.

The scale is large. According to the World Bank's *What a Waste 3.0*, the world produced 2.56 billion tonnes of municipal solid waste in 2022, and without action this is projected to reach 3.86 billion tonnes by 2050. Its earlier report, *What a Waste 2.0*, found that waste accounted for about 5% of global greenhouse gas emissions in 2016.

Recyclr helps at the smallest level: one household deciding what to do with one pile of waste.

## What it does

1. The user uploads a photo, takes one with their phone camera, or pastes one with Ctrl+V. They can add another photo at any time.
2. The AI identifies each item, its material, whether it is recyclable (yes / partly / no), and an estimated weight.
3. **Material analysis** groups the items by material (plastic, glass, metal, paper and so on) and explains how each material is recycled and why recycling or reusing it helps the climate.
4. The app suggests 2-3 projects using those items. Each has an overview, materials, tools, difficulty, time, detailed step-by-step instructions, tips, and a safety note.
5. Every project links to a **YouTube tutorial search** so users can watch someone build it.
6. If the user does not like the ideas, **Show me different ideas** asks the AI for new projects and tells it which ones to avoid.
7. It shows an estimate of the waste diverted, in kg.

> All weights and savings are **estimates** based on typical item sizes, not measurements.

## How it works

```
Browser (React)  →  /api/analyze  →  Gemini vision model  →  JSON  →  Browser
```

- **Frontend:** React + Vite. The photo is resized in the browser (max 1024 px) before upload to keep requests small and fast. The interface has a dark theme and works on both laptop and phone screens.
- **Backend:** one small function that holds the API key (never exposed to the browser), sends the photo to Google Gemini, and returns structured JSON.
- **AI prompt:** lives in `lib/analyze.js`. It forces a fixed JSON format (items, material breakdown, projects), requires every project field to be filled in, and tells the model to list only items it can clearly see.
- **Different ideas:** the app sends the titles of the rejected projects back to the AI so it suggests something new instead of repeating itself.
- **Video links:** the AI writes a short search phrase for each project, and the app turns it into a YouTube search link. We do this instead of asking the AI for video links, because AI can invent links that do not exist.
- **Reliability:** the backend retries when the model is busy and can fall back to a second model.
- **No database.** Nothing is stored, and photos are not saved.

## Tech stack

React, Vite, JavaScript, Node.js, Express (local server), Vercel serverless function (deployment), Google Gemini API, GitHub.

## AI tools used

**In the product (what users interact with):**
- **Google Gemini API** analyzes the photo, identifies items and materials, estimates weights, and writes the project ideas.

**To build the project (development help):**
- **Claude (Anthropic)** helped us with coding guidance, debugging, interface design mockups, and drafting this README.

**Human work:** the idea, research, product decisions, testing, design choices, and final review of the code and content were done by the team. AI suggestions were reviewed and tested before we used them.

## Run it locally

You need [Node.js](https://nodejs.org) (LTS) and a free Gemini API key from [Google AI Studio](https://aistudio.google.com).

```bash
git clone https://github.com/Darsheel-Tamang/Recyclr.git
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

If you change the AI prompt in `lib/analyze.js`, restart `server.js` for the change to take effect.

Never commit your `.env` file. It is listed in `.gitignore`.

## Project structure

```
Recyclr/
├── api/analyze.js     # Vercel serverless function (production)
├── lib/analyze.js     # AI prompt and Gemini call (shared)
├── server.js          # Local development server
├── public/            # Logo and static files
├── src/
│   ├── App.jsx        # Main UI and logic
│   ├── App.css        # Styling (dark theme, laptop and phone layouts)
│   └── mockData.js    # Sample result used for design and as a demo backup
├── .env.example       # Example environment variables
└── vite.config.js     # Dev proxy from /api to the local server
```

## Limitations and honest notes

- Weights, materials, and waste-saved numbers are rough estimates from a photo. The AI can misjudge a material, especially the exact type of plastic.
- The AI can misidentify items in dark, blurry, or crowded photos.
- Recycling rules differ by city, so check what your local facility accepts.
- YouTube links open a search for tutorials. We do not pick specific videos.
- Project ideas include safety notes, but children should be supervised.
- We use a free AI tier, so heavy use may hit rate limits.

## What's next

- Local recycling center and drop-off information, starting with Kathmandu
- Nepali language support
- Saved projects and a community gallery
- A running total of waste diverted over time

## Team

| Name | Role |
|---|---|
| Yathartha Shrestha | Leader |
| Darsheel Tamang | Coder |
| Saurav Kumar Shah | Research |
| Lacchit Khatri | Pitcher |

## Progress log

1. Idea, repo, and Vite + React setup
2. UI built with mock data
3. Real AI connected (Gemini vision)
4. Deployed on Vercel
5. Added material analysis, YouTube tutorials, the different-ideas button, and paste and add-photo options
6. Redesigned the interface (dark theme, laptop and phone layouts)