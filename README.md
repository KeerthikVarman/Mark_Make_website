# Mark_Make_website

Official business website for **Mark Make Computers** (Bazaar, Dharmapuri, Tamil Nadu) — 30+ years of wholesale computers, Lenovo / Dell / HP laptops, Epson & Canon printers, 12A / 88A / Samsung toner cartridges, original ink bottles, accessories, government office & private school IT supply, and CP PLUS / Hikvision / Dahua CCTV solutions.

## Tech Stack
- **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS v4
- **3D Product Previews:** Lazy-loaded `@google/model-viewer` with lightweight `.glb` models (`public/models/`)
- **SEO / AEO / GEO:** Build-time SSR pre-rendering (`scripts/prerender.mjs`), JSON-LD `@graph` (`ComputerStore` / `LocalBusiness`, `FAQPage`, `Product` + `3DModel`), `robots.txt`, `sitemap.xml`, and `llms.txt`
- **3D Asset Pipeline:** Reusable `mapanything-3d-pipeline` skill & scripts (`scripts/extract_frames.py`, `scripts/build_3d_assets.py`) targeting Apache 2.0 `facebook/map-anything-apache`

## Contact (NAP)
- **Address:** No. 171, P R Srinivasa Rao Street, Opposite State Bank of India Town Branch, Bazaar, Dharmapuri - 636701, Tamil Nadu, India
- **Call:** +91 93444 10266
- **WhatsApp:** +91 97905 55514
- **Hours:** Monday – Sunday, 9:00 AM – 9:00 PM

## Development & Build
```bash
npm install
npm run dev      # Start local dev server
npm run build    # Production build + SSR pre-render + JSON-LD validation
npm run preview  # Serve production dist/ locally
```
