# Snapgram

> Share your moments, your way.

A production-ready Instagram-inspired social media app built with React, Vite, and Tailwind CSS.

---

## ⚡ Local development

```bash
# 1. Install dependencies
npm install

# 2. Start dev server (http://localhost:5173)
npm run dev
```

---

## 🚀 Deploy to Netlify (3 ways)

### Option A — Netlify Drop (fastest, no account needed for temp URL)
```bash
npm run build
```
Then drag-and-drop the **`dist/`** folder onto [netlify.com/drop](https://app.netlify.com/drop).

---

### Option B — Netlify CLI
```bash
npm install -g netlify-cli
npm run build
netlify deploy --prod --dir dist
```

---

### Option C — GitHub → Netlify (recommended for permanent URL + auto-deploys)

1. Push this folder to a new GitHub repo
2. Go to [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import an existing project**
3. Connect your GitHub repo
4. Netlify auto-detects the settings from `netlify.toml`:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
5. Click **Deploy site** — live in ~60 seconds ✅

---

## 🗂 Project structure

```
snapgram/
├── index.html           ← HTML shell + Google Fonts
├── netlify.toml         ← Build config + SPA redirect
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── public/
│   └── favicon.svg      ← Snapgram gradient "S" icon
└── src/
    ├── main.jsx         ← React DOM entry point
    ├── index.css        ← Tailwind + custom animations
    └── App.jsx          ← Complete app (1 400 lines)
```

## Tech stack

| Layer | Library |
|-------|---------|
| UI framework | React 18 |
| Build tool | Vite 5 |
| Styling | Tailwind CSS 3 |
| Icons | Lucide React |
| Hosting | Netlify |
