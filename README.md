# Over The Board

Chess matching app for nearby over-the-board games in Greater Buenos Aires.

## Stack

- Frontend: Next.js + Tailwind CSS + shadcn-style UI components
- Backend: .NET 10 (Minimal API) + Supabase (PostgreSQL)
- Integrations: Telegram Bot API, Chess.com API, Lichess API, Google OAuth

## Features implemented

- Telegram match notifications with offline queue fallback
- User profile create/update with required field validation
- Nearby opponent search using geolocation request inputs
- Chess.com and Lichess account linking for rapid ratings

## Project structure

- `frontend`: Next.js app with pages for Dashboard, Profile, Match, Settings
- `backend`: .NET 10 API with endpoints and PostgreSQL persistence

## Run locally

1. Create a Supabase project and get your Postgres connection string.
2. Run backend:
   - Go to `backend`
   - Set env vars from `.env.example` (or update `appsettings.json`) with your Supabase DB credentials
   - Run `dotnet run`
3. Run frontend:
   - Go to `frontend`
   - Copy `.env.example` to `.env.local`
   - Run `npm install`
   - Run `npm run dev`

## API endpoints

- `POST /api/profile`
- `POST /api/matches/search`
- `POST /api/matches/notify`
- `POST /api/telegram/link`
- `POST /api/telegram/test`
- `POST /api/ratings/chesscom/link`
- `POST /api/ratings/lichess/link`
- `GET /api/auth/google/login`
- `GET /api/auth/me`

## Notes

- All user-facing UI text is in English.
- To support local development without OAuth, requests can include `X-User-Id` header.
