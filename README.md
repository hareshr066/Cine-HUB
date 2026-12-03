# Cine Hub — Home of Tamil Cinema Fans

> **“My Tamil cinema life, tracked, shared, and fun.”**
> Mobile-first Expo (React Native) app for iOS & Android + shared TypeScript core + secondary Next.js web companion & admin console.

---

## 1. Monorepo Architecture

- **`apps/mobile`** (**Primary App** — Expo SDK 58 + Expo Router + Reanimated + FlashList + Haptics + Noto Sans Tamil)
  - **5 Tabs**: `Home`, `Discover`, `Log (+)`, `Play`, `Profile`
  - **Modals & Screens**: Onboarding (`onboarding`), Movie Detail (`movie/[id]`), FDFS Live Hub (`live/[id]`), Kollywood Arcade (`games/[slug]` — 12 games including Kollywood Connections & Higher/Lower), Fan Clubs (`clubs`), Cine Wrapped (`wrapped`), Settings/Privacy (`settings`)
- **`packages/core`** (100% pure TypeScript, Vitest-tested):
  - Diary & half-star types, i18n (`EN` / `தமிழ்` / `Tanglish`), XP/Levels & IST (`Asia/Kolkata`) streak freezes, 12 game engines, Tamil/Tanglish search & explainable recommendations + Movie Night Picker, Spoiler Shield, Tanglish moderation pipeline, Verdict Forecast, and Cine Wrapped.
- **`packages/api`** (Typed repository + TMDB adapter + offline queue):
  - `MockCineHubRepository` (43 verified Tamil films 1987–2026, 30 real stars/directors/composers, 328 diary entries, 320 trivia questions, 32 daily puzzles, 20 quests, 3 fan clubs, 215+ live FDFS posts)
  - `SupabaseCineHubRepository` (Postgres, Auth, Realtime, RLS)
  - `CachedTmdbProvider` (with required TMDB attribution and zero-key SVG poster fallback)
- **`packages/ui`** (Shared Letterboxd-obsidian Dark & Light tokens, spacing, radii, typography, 44px touch targets)
- **`apps/web`** (**Secondary App** — Next.js App Router + PWA + Letterboxd-style Film Diary (`/diary`), Arcade (`/arcade`), Live FDFS Film Pages, & Moderator Desk (`/admin`))

---

## 2. Local Setup & Running

### Install & Run Tests
```bash
npm install
npm test
```

### Run Primary Mobile App (Expo)
```bash
cd apps/mobile
npx expo start          # Scan QR in Expo Go, or press 'a' (Android) / 'i' (iOS) / 'w' (Web)
npx tsc --noEmit        # Verify mobile TypeScript
```

### Run Secondary Web App & Admin Console
```bash
npm run web:dev         # Opens http://localhost:3000 (landing + feed + /admin)
npm run web:build       # Production Next.js build
```

---

## 3. Environment Variables

### Mobile (`apps/mobile/.env`)
```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
EXPO_PUBLIC_TMDB_API_KEY=your-tmdb-v3-api-key
```

### Web (`apps/web/.env.local`)
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_TMDB_API_KEY=your-tmdb-v3-api-key
LLM_MODERATION_API_KEY=optional-server-moderation-key
```

> Leave Supabase & TMDB keys unset to run 100% offline/demo out of the box with `MockCineHubRepository` and placeholder SVG art.

### Database Setup (Supabase)
Run [`supabase/schema.sql`](./supabase/schema.sql) in your Supabase SQL Editor to create all tables, indexes, and Row Level Security (RLS) policies.

---

## 4. EAS Build & Store Submission (Android & iOS)

Configured via [`apps/mobile/eas.json`](./apps/mobile/eas.json):

```bash
cd apps/mobile
npx eas-cli@latest login
npx eas-cli@latest build:configure

# Internal Android APK for testing on mid-range phones
npx eas-cli@latest build --platform android --profile preview

# Production Android App Bundle (.aab) & iOS (.ipa)
npx eas-cli@latest build --platform android --profile production
npx eas-cli@latest build --platform ios --profile production

# Store submission
npx eas-cli@latest submit --platform android --profile production
npx eas-cli@latest submit --platform ios --profile production
```

---

## 5. Deploy Web App to Vercel

Configured via [`vercel.json`](./vercel.json):
1. Import the repository (`hareshr066/Cine-HUB`) in Vercel.
2. Keep root directory `.` — `vercel.json` automatically builds `apps/web` (`npm run web:build`) and outputs `apps/web/.next`.
3. Optionally add `NEXT_PUBLIC_TMDB_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel Project Settings -> Environment Variables.

### Store Listing Checklist
- [ ] Replace placeholder icons in `apps/mobile/assets/` with final 1024×1024 Cine Hub artwork
- [ ] Verify TMDB attribution notice appears on film metadata views when TMDB keys are enabled
- [ ] Include Privacy Policy & Terms URLs (mirroring `/guidelines` & `settings.tsx`: city-only check-ins, data export, account deletion)
- [ ] Declare `12+ / Teen` rating with user-generated content moderation, Safe Mode, Report & Appeal flows
- [ ] Capture screenshots in Theatre Dark Mode across 5 tabs + Daily Cine-dle + FDFS Spoiler Shield

---

## 5. Future Feature Roadmap
- Real-time WebSocket matchmaking for Head-to-Head Duels (`duels` table + Supabase Realtime Broadcast)
- Shareable Instagram Stories card export via `react-native-view-shot`
- Regional OTT availability webhooks (Sun NXT, Prime Video, Netflix India, Disney+ Hotstar, Aha Tamil)
- Audio-free lyric/theme hum challenge using licensed Web Audio synth tones
