# Avinash Rauniyar — v4

A documentary in seven chapters, not a portfolio.

## Chapters
01 Origin · 02 The turn · 03 The first thing I sold · 04 Builders ·
05 Mohbatti · 06 Paisa · 07 What I'm becoming

## Notable pieces

- **The conversation** (Ch 01) — an inline-SVG scene of a father and a ten-year-old,
  drawn on scroll with `stroke-dashoffset`, dialogue revealing beside it. Three
  generations of the same question.
- **Schooling grid** (Ch 02) — St Joseph's Maharajganj → Oxford Public School
  Gorakhpur → the deliberate gap year.
- **Off the clock** — chess, skating, basketball, learning, travel.

## Age is computed, not hardcoded

DOB `11 August 2007` lives in a tiny inline head script. Any `[data-age]`
element gets the number, `[data-age-word]` gets it spelled out. It runs
before paint and does **not** depend on GSAP, so it is correct even in
static fallback mode. The site never goes stale on a birthday.

## Theme

Dark throughout, four-tone scale: `--bg-0 #0D0B09` · `--bg-1 #141110`
· `--bg-2 #1B1715` · `--bg-3 #241F1B`.

## Stack

Hand-written HTML/CSS/JS, no build step. GSAP + ScrollTrigger + Lenis
**vendored in `/js/`** — no CDN dependency. Fully readable with JavaScript
disabled. Respects `prefers-reduced-motion`.

## Deploy
1. github.com/new → create repo → copy URL
2. `git remote add origin <URL> && git branch -M main && git push -u origin main`
3. vercel.com/new → import → Framework: **Other** → Deploy

## Accuracy
- CA and CFA: **aspirant, preparing.** No exam cleared, no attempt date claimed.
- No degree in progress. 2026 is a stated gap year after Class XII (Biology).
- Mohbatti figures come from the case-study document.
