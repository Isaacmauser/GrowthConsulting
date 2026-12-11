# Expansion Guide

A luxury black-and-gold growth platform for small-business owners. Owners take a one-question-at-a-time Growth Assessment, see their readiness score and five-stage roadmap on a dashboard, test decisions in the Growth Simulator and 25 calculators, explore eight growth areas, learn in the Academy, follow a personalized 90-day roadmap, keep everything in one plan, and ask a floating AI consultant.

## Run it

You need [Node.js](https://nodejs.org) 18 or newer. There is nothing to install.

```bash
cd expansion-guide
npm start            # or: node server.js
```

Open http://localhost:3000. Without an API key, the AI consultant runs in **guide-search mode**: it still runs the owner's numbers through the site's calculators, draws charts for the six suggested questions, explains formulas, finds lessons and proposes plan tasks. The consultant's header says which mode it is in.

## Test it

- `npm test` checks the math: the calculators (including the $20/hour example: $1,993 a month, $4,983 in sales, and the brief's hire example: $3,500 cost, $7,000 required, +$1,000 profit at $9,000), the five growth stages, the readiness score, the simulator, all 20 quick tools, every link in the growth hub and the assessment-to-profile step.
- `npm run build:single` writes `dist/expansion-guide.html`, the whole site in one file.
- Browser tests (optional; needs Python 3 and Playwright: `pip install playwright && playwright install chromium`):
  - `python3 tests/e2e.py http://localhost:3000/` clicks through every page, button, slider, calculator, navigation link and interactive component (303 checks), including old saved data, reduced motion, mobile and keyboard use.
  - `python3 tests/single.py` checks the one-file build and the artifact-viewer fallbacks.
  - `python3 tests/live.py` checks live AI against a stand-in API: run `node tests/mock-anthropic.js`, then start the server with `PORT=4101 ANTHROPIC_API_KEY=test-key-123 ANTHROPIC_BASE_URL=http://127.0.0.1:4200 node server.js`.
  - Set `CHROME_PATH` to use an installed Chrome instead of Playwright's Chromium.

## Turn on the live AI consultant

1. Get a Claude API key at https://console.anthropic.com.
2. Copy `.env.example` to `.env` and set `ANTHROPIC_API_KEY=...`.
3. Restart the server. The consultant's header changes to "Live AI."

The key stays on the server: the browser calls `/api/chat`, and `server.js` calls the Claude API. The AI never does arithmetic itself — it calls the same calculator functions the site uses (`public/js/coach.js`), and each answer shows the numbers used. For the six suggested questions the site adds a chart built from its own calculators. Tasks the AI suggests are added only after the owner taps "Add to my plan." The consultant uses business numbers only when the owner allows it under "What the consultant can see."

Optional settings in `.env`: `ANTHROPIC_MODEL` (default `claude-sonnet-5-5`), `ANTHROPIC_VERSION` (default `2026-10-21`), `PORT` (default 3000), `CHAT_RATE_LIMIT` (questions per visitor per 10 minutes, default 30). If the AI service fails, the consultant answers that question in guide-search mode and says so.

## Put it online

Any host that runs Node works (Render, Railway, Fly.io, a small VPS): upload this folder, set the start command to `node server.js`, and add `ANTHROPIC_API_KEY` as an environment variable in the host's settings — never in the public files and never committed (`.env` is for your machine only). Most hosts set `PORT` for you.

Static-only hosting (no Node) also works: upload the `public` folder. The consultant then stays in guide-search mode.

## What's on the site

| Page | What it does |
|---|---|
| Home | Cinematic hero with flowing gold ribbons and a cursor-reactive 3D growth visual, a live hire-affordability demo, the eight growth areas and four sample businesses |
| Growth Assessment | 13 questions, one at a time, with large icon choices, gold sliders, a big animated amount, manual entry, “I’m not sure” estimates and a graph that reacts to each answer |
| Results | Readiness gauge, growth stage, strengths, weaknesses, opportunities and priorities |
| Dashboard | One recommendation with up to three steps; readiness, revenue, profitability, cash in/out, team capacity, inventory health, customer acquisition and expansion potential cards (month/quarter/year, customizable, each opens a detail panel); the five-stage roadmap with transparent criteria |
| Decision details | Only the numbers one decision needs, with “I’m not sure” help and labeled estimates |
| Simulators | The Growth Simulator (11 levers, three scenarios side by side, editable assumptions, before/after comparison, Save This Scenario), the five core calculators and 20 quick tools |
| Explore Growth | Eight growth areas, six tools and topics each, plus the hiring timeline, campaign builder and expansion-readiness checklist, growth guides and the tools directory (filters, comparison, recommendations, templates) |
| Academy | Featured lesson, carousels (recommended, continue watching, the essential seven, saved, by topic), lesson pages with chapters, exercises, resources and completion tracking |
| My Plan | Animated checklist, saved scenarios and lessons, print/PDF, one-page HTML, text, copy, backup and import; links to the 90-day roadmap |
| 90-day roadmap | Personalized milestones in three phases with cost, benefit, time, resources, status and a success target |

Search the whole site with **/** or **Ctrl+K**; it also offers “continue where you left off.”

## Where things live

| File | What it holds |
|---|---|
| `public/js/calc.js` | Calculator math, explanations, the recommendation engine |
| `public/js/growth.js` | Five stages, readiness score, growth analysis, the Growth Simulator model, the 20 quick tools |
| `public/js/hub.js` | The eight growth areas, tools directory, assessment questions, Academy extras (exercises, chapters, resources) and the 90-day roadmap |
| `public/js/content.js` | Guides, lessons, templates, decision questions, sample businesses, glossary |
| `public/js/coach.js` | AI rules, the calculator tools the AI can call, and guide-search answers |
| `public/js/fx.js` | Ribbons, the 3D hero, counters, rings, scroll reveals, gold icons and illustrations |
| `public/js/core.js` | Saved state, routing, navigation, search, plan model, shared charts and controls |
| `public/js/pages-*.js`, `chat.js` | The pages and the floating AI consultant |
| `public/css/styles.css` | The design system |
| `server.js` | Static hosting plus `/api/health` and `/api/chat` |

## Design notes

- Palette: Obsidian `#080808`, Charcoal `#141414`, Metallic Gold `#D4AF37`, Champagne `#F5D98B`, Antique `#997326`, Soft White `#F7F5EF`, Silver `#A6A6A6`. Fonts: Playfair Display (headlines) and DM Sans (interface and numbers), from Google Fonts.
- All motion is lightweight CSS and SVG (no animation libraries), pauses off-screen, and switches off for visitors who ask their device for reduced motion.
- Illustrations are custom gold line art. To use licensed photographs for the growth areas, put the image files in `public/images/` and set `photo: 'images/your-file.jpg'` and `photoAlt: '…'` for that area in `public/js/hub.js`.
- Tools show monogram badges rather than company logos. Use official logos only with each company's permission.

## Add or replace videos

Video lessons use verified YouTube videos with the creator credited. Lessons without a fitting video are complete written lessons and are labeled that way. Lesson cover art is ours and is never presented as a video frame.

- Quick preview: open **Academy → Add or replace videos** (link at the bottom of the Academy). Paste a YouTube link, add the title and creator, and use **Test playback**. If a creator blocks embedding, the test says so.
- Publish for every visitor: on that page choose **Export videos.json** and replace `public/data/videos.json` on your server. Use `null` for a lesson to make it a written lesson.
- If a video stops working, visitors see a "Watch on YouTube" link and the written walkthrough — never a broken player.

## Saving and privacy

Answers, calculator numbers, scenarios and plans are saved in the visitor's browser (localStorage key `expansionGuide.v1`) on that device only; the plan page and footer say so. The redesign keeps the same key and data shape, so plans saved before the redesign open unchanged, and old links (`#welcome`, `#start`, `#calculators`, `#videos`) redirect to their new pages. Owners can download a backup file and import it on another device. Nothing leaves the browser in guide-search mode; with live AI, only what the owner chooses to share is sent with their question. There are no accounts.

## Notes

- Prices appear only where they were checked on the official site (Microsoft Teams, HubSpot); every other tool says "see current plans" and links to its official site. Check them every few months.
- Sample businesses and worked examples use fictional numbers and are labeled as examples. The hero's readiness and stage chips are computed from a sample business and say so.
- This is planning help, not legal, tax or financial advice. The site says so in the footer and the consultant says so when asked about those topics.
