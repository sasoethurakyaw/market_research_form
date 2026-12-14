# FIELD-OS — Medical Supply Field Market Research

Mobile-first, lightweight web app built for rapid field market research when meeting medical supply shop owners. Data is persisted directly in `localStorage` with CSV, JSON, and 6-part short code export.

## Features

- **Quick Entry (`မှတ်မယ်`)**: One-tap Shop selector, 7 core medical supply items (+ Custom), one-tap Variant/Size/Ply chips, remembered custom Brands, fast numeric Price keypad (`×000`, `+500`, `+1k`, `+5k`), Unit & Pack selector, and 3-way Sales Velocity (`Fast / Mod / Slow`).
- **Log Sheet (`ဇယား`)**: Switch between Mobile Cards, Field Research Log Table, and Cross-Shop Price Comparison (`LOWEST` / `HIGHEST` highlight).
- **Short Code & Excel Export**: Generates 6-part short codes (`Shop | Item | Variant | Brand | Price / Unit | Velocity`), UTF-8 BOM CSV for Excel/Google Sheets, and JSON backup/restore.

## Local Development

```bash
npm install
npm run dev
```

## Deploy to Vercel

Option 1 (Vercel CLI):
```bash
npm i -g vercel
vercel
```

Option 2 (GitHub):
Push this directory to GitHub and import the repository in Vercel — Vite is auto-detected (`npm run build` -> `dist/`).
# market_research_form
# market_research_form
