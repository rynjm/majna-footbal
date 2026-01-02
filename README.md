# Majna Thoum Football Match Organizer

A mobile-first web application for organizing casual football matches in Majna Thoum.

## Features
- **Create Matches**: Schedule upcoming games with date and time.
- **Vote System**: Upvote or downvote matches to show interest (Anti-spam protections included).
- **Feed**: View matches sorted by the soonest upcoming date.
- **Mobile First**: Optimized for phone usage.

## Tech Stack
- **Framework**: Next.js 14
- **Styling**: Vanilla CSS (Glassmorphism, Football Theme)
- **Database**: Local JSON file (persisted in `data.json`)

## Getting Started

1. **Install Dependencies** (if not already done):
   ```bash
   npm install
   ```

2. **Run Production Server**:
   ```bash
   npm run build
   npm start
   ```
   Open [http://localhost:3000](http://localhost:3000)

3. **Development Mode**:
   ```bash
   npm run dev
   ```

## Deployment
This app is production-ready. You can deploy it to any VPS or Node.js hosting.
For Vercel deployment, note that the data persistence (JSON file) will reset on every deployment. For permanent data on serverless, connect a real database (e.g. MongoDB/Supabase) in `lib/db.js`.
