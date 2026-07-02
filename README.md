# Pulse — Fitness Tracker UI

A fully functional fitness app frontend built with **Next.js 16**, **React 19**, **Tailwind CSS 4**, and **shadcn/ui**. Track workouts, nutrition, and progress with zero backend required — data persists in `localStorage`. Ready for contributors to plug in Supabase or any other provider.

![Dashboard](docs/screenshots/dash.png)

## Features

- **Dashboard** — daily calories, water, steps, active minutes, streak, and smart recommendations
- **Workouts** — weekly planner, live workout session with set tracking, history, and muscle balance insights
- **Nutrition** — meal logging, macro tracking, suggested meals
- **Progress** — weight trends, body composition estimates, weekly energy balance charts
- **Onboarding** — first-time setup with personalized calorie/macro targets
- **Settings** — edit profile, export/import JSON, reset demo data

## Quick start

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
pnpm build   # production build
pnpm start   # serve production build
```

## Tech stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router) |
| UI | shadcn/ui (base-nova), Tailwind CSS 4 |
| State | Zustand + localStorage persist |
| Charts | Recharts |
| Validation | Zod (optional, settings/import) |

## Project structure

```
app/                    # Next.js routes
components/
  screens/              # Main tab screens
  flows/                # Onboarding, workout, modals
  ui/                   # shadcn components
hooks/                  # useMeals, useWorkouts, etc.
lib/
  types/                # TypeScript types
  data/                 # Seed data + calculations
  store/                # Zustand store
  providers/            # Data provider interface (local + Supabase stub)
docs/
  ARCHITECTURE.md       # How the app is structured
  BACKEND.md            # Supabase integration guide
```

## Data persistence

By default, all data is stored in the browser via Zustand's `persist` middleware (`localStorage` key: `pulse-fitness-state`). No server or account needed.

To connect a backend, see [docs/BACKEND.md](docs/BACKEND.md).

## Environment variables

Copy `.env.example` to `.env.local`:

```env
NEXT_PUBLIC_DATA_PROVIDER=local
```

## Roadmap (backend)

- [ ] Implement `SupabaseProvider` (stub included)
- [ ] Auth (email/OAuth)
- [ ] Food database API (Open Food Facts)
- [ ] Exercise library API (wger.de)
- [ ] PWA / offline support

## License

MIT — see [LICENSE](LICENSE).
