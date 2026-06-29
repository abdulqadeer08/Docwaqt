# DoctorWaqt

**Sahi Doctor, Sahi Waqt** — Pakistan's doctor timetable & AI chatbot platform.

## Tech Stack

- **Frontend**: Next.js 14 (App Router) + TypeScript
- **UI**: Tailwind CSS + Radix UI primitives
- **Animations**: Framer Motion
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL) with RLS
- **Auth**: Supabase Auth (Email + OTP)
- **AI Chatbot**: Claude API
- **Voice**: Web Speech API + ElevenLabs
- **State**: Zustand

## Development

```bash
npm run dev    # Start dev server on localhost:3000
npm run build  # Production build
npm run lint   # Lint check
```

## Phase Status

| Phase | Description | Status |
|-------|-------------|--------|
| Phase 0 | Project Setup + DB + Auth + Layout | ✅ Done |
| Phase 1 | Login Page | ⬜ Pending |
| Phase 2 | Admin Panel | ⬜ Pending |
| Phase 3 | Public Pages | ⬜ Pending |
| Phase 4 | AI Chatbot | ⬜ Pending |
| Phase 5 | Voice Support | ⬜ Pending |
| Phase 6 | PWA + Polish | ⬜ Pending |

## Setup

1. Create a [Supabase](https://supabase.com) project
2. Run `supabase/schema.sql` in the Supabase SQL Editor
3. Copy `.env.local` and fill in your credentials
4. Run `npm run dev`

## Environment Variables

See `.env.local` for the full list of required environment variables.
