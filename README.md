# Miyawaki Forest School — Zen Japanese Redesign

Static multi-language website redesign of [miyawakiforestschool.com](https://miyawakiforestschool.com/th/) crafted in a minimalist Zen Japanese aesthetic (Washi paper, Sumi ink, Kyoto moss green, hairline Shoji dividers, generous *Ma* spacing).

## Features
- **132 pages across 4 languages**: Thai (`/th/`), English (`/en/`), Chinese (`/zh/`), and Japanese (`/ja/`).
- **In-place language switching**: Switching languages preserves the exact current subpage path.
- **Self-contained local media**: All 56 images, icons, video, and thumbnails bundled under `/media/` and `/images/`.
- **Zero build step**: Static HTML + shared `/zen.css` + `/zen.js`, ready for instant deployment on Vercel.

## Local Preview
```bash
python3 -m http.server 8765
```
Open `http://localhost:8765`.
