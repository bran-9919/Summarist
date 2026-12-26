# Summarist — FES Module 9 Advanced Virtual Internship

Built with **Vite + React + TypeScript + Redux Toolkit + React Router + React Icons**.

## Features
- **Home Page (`/`)**: Starter design with animated active statistics headings and global Auth Modal trigger.
- **Global Auth Modal (Redux)**: Login, Sign up, Forgot Password, Guest Login (`guest@gmail.com`), and Google Demo Login with form validation and `localStorage` persistence.
- **For You (`/for-you`)**: Selected book, Recommended books, and Suggested books fetched live from the Summarist Cloud Functions API, with real audio durations, Premium pills, and skeleton loading states.
- **Book Details (`/book/:id`)**: Metadata, tags, descriptions, Read/Listen subscription gating, and Add/Remove from My Library.
- **Audio Player (`/player/:id`)**: Full summary with adjustable font size (`Aa` in sidebar), fixed bottom audio player with Play/Pause, +/-10s skip, draggable seek bar, and automatic "Finished" tracking on completion.
- **Choose Plan (`/choose-plan`)**: Premium Plus Yearly (7-day free trial) & Premium Monthly plan switcher, sticky CTA, test-mode checkout modal (with optional Stripe URL env overrides), and 4-item FAQ accordion.
- **Settings (`/settings`) & My Library (`/library`)**: Subscription plan status, email display, Saved Books, and Finished Books.
- **Debounced Search Bar (300ms)** & **Responsive Sidebar** across all app routes.

## Scripts
- `npm run dev` — Start local dev server
- `npm run build` — Type-check, build production bundle, and generate `dist/404.html` SPA fallback

## Deployment
- **GitHub Pages**: Includes `.github/workflows/deploy.yml`, dynamic Vite `base`, `BrowserRouter` `basename`, and `dist/404.html`. Set repository Pages source to **GitHub Actions**.
- **Vercel**: Includes `vercel.json` SPA fallback rewrite for zero-config deployment.
