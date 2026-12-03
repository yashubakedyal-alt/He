# AutoForge AI v6 — GitHub Pages Ready + Node Backend Support

## Why v5 Wasn't Running Directly on GitHub Pages & What v6 Fixes
- GitHub Pages hosts **static frontend files** (`./` relative paths) and cannot run a background Node/Express server (`server/index.js`) by itself.
- **v6** sets `base: './'` in `vite.config.ts`, adds a GitHub Actions workflow (`.github/workflows/deploy.yml`) to build `./dist` and deploy to GitHub Pages automatically, and lets the UI generate content (including direct Gemini calls when a Gemini API key is saved in **API Keys**) even when no backend server is attached.
- Note: Private OAuth/Graph secret tokens and server-side FFmpeg `.mp4` rendering / live social API uploads require a Node.js host (`npm run server`) rather than public static GitHub Pages.

## GitHub Pages Setup
1. Upload the project files to a GitHub repository (`main` or `master` branch).
2. In GitHub repo -> **Settings > Pages**, set **Source** to **GitHub Actions**.
3. Push changes (or run the **Deploy AutoForge AI to GitHub Pages** workflow under **Actions**) and open the generated `*.github.io` URL.
