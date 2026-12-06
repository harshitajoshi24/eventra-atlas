# Eventra — AI-Verified Hackathon Atlas on a 3D Globe

Eventra is a high-performance 3D WebGL hackathon discovery and trust-verification platform powered by Three.js, WebCrypto (`ECDSA P-256`), and a zero-dependency Python 3.12 + SQLite backend (`HMAC-SHA256`).

## Key Features
- **3D WebGL Globe & Tilted Vector Map**: Custom GLSL ocean/atmosphere shaders, `InstancedMesh` trust beacons, target reticles, regional constellation arcs, frame-rate independent inertia, and lazy-loaded 220-country / 1,500-city vector map (`mapdata.json`).
- **Eventra AI Copilot**: Plain-English search, event comparisons, safety guidance, and interactive globe links powered by the built-in Eventra Neural Engine (with optional `GEMINI_API_KEY` or `OPENAI_API_KEY`).
- **Domain & Listing Fraud Scanner**: Checks URLs/domains for HTTPS, official platforms (`mlh.io`, `devpost.com`, `devfolio.co`, `ethglobal.com`, `.edu`), red flags, and green signals.
- **Cryptographic Trust Center**: Live dataset `SHA-256` integrity seal, local `ECDSA P-256` hash chain, server `HMAC-SHA256` SQLite ledger, downloadable JSON & HTML Trust Certificates, and community event submission.

## Quick Start (Local)
```bash
python build.py
python server.py
```
Open `http://127.0.0.1:8000` in your browser.

## Environment Variables (Optional)
- `PORT` (default `8000`)
- `ATTEST_SECRET` (HMAC-SHA256 signing secret)
- `GEMINI_API_KEY` or `OPENAI_API_KEY` (optional cloud AI acceleration)

## Deployment
Ready-to-deploy configs are included for:
- **Vercel**: `vercel.json` + `api/index.py`
- **Render**: `render.yaml`
- **Docker**: `Dockerfile`
- **Cloudflare Pages / Netlify**: `dist/_headers`
