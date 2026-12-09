# Avinash Rauniyar — 3D Builder's Notebook & Documentary Portfolio

A unified portfolio combining the **7-chapter documentary narrative** from `avinash-portfolio-henna-three.vercel.app`, a **centered architectural 3D hero**, and up-to-date builds from **GitHub** and **Vercel** (`Socio Craftco`, `Veya`, `Mohbatti`, `Focusly`, `Hill Wave`, `The Quiet Mechanism`, and `Veda & Associates`).

## Stack
- Semantic HTML (`index.html`) + unified CSS (`style.css`) + vanilla JS (`app.js`)
- **Three.js (`js/three.min.js`)** — centered WebGL 3D sculptural cluster, orbital rings, and cursor/scroll-reactive particle field
- **GSAP + ScrollTrigger + Lenis (`js/`)** — 5-blind architectural preloader, centered hero choreography, smooth scrolling, pinned 3D Veya phone showcase, scroll-drawn SVG dinner-table scene, animated counters, and 3D perspective card tilt with dynamic glare
- All images (`assets/`) and JS libraries (`js/`) are vendored locally — zero external asset hotlink failures and no build step required.

## Run locally

```sh
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Deploy to Vercel
- Framework Preset: **Other** (no build command needed; root directory contains `index.html`).
