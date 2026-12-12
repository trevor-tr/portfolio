# Portfolio

React 19 + Vite + TypeScript, Tailwind v4, GSAP + Motion, Cloudflare Pages.
Plan: see the "portfolio" Project in Claude (`website-plan.md`).

## Setup (run on your machine)

```bash
npm install react react-dom react-router gsap @gsap/react motion lenis i18next react-i18next
npm install -D vite @vitejs/plugin-react typescript @types/react @types/react-dom @types/node tailwindcss @tailwindcss/vite
npm run dev
```

## Structure

```
src/
  app/            router, providers, layouts
  components/     ui/ and layout/
  features/       home
  lib/            gsap, motion (Lenis), i18n
```

Languages: `/en`, `/vi`, `/zh` (zh = Traditional Chinese, i18n code `zh-TW`). Fallback: English.
