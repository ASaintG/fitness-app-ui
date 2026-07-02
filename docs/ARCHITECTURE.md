# Architecture

## Overview

Pulse uses a layered architecture designed so the UI never depends on a specific backend. All screens consume **hooks**, hooks read/write the **Zustand store**, and the store can be backed by different **providers**.

```
┌─────────────────────────────────────────┐
│  UI (screens/ + flows/)                 │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│  Hooks (hooks/)                         │
│  useUser, useMeals, useWorkouts, ...    │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│  Zustand Store (lib/store/)             │
│  fitness-store.ts + persistence.ts      │
└─────────────────┬───────────────────────┘
                  │
        ┌─────────┴─────────┐
        ▼                   ▼
  localStorage         Provider API
  (default)         (Supabase, etc.)
```

## State management

The global store (`lib/store/fitness-store.ts`) holds:

| Field | Description |
|-------|-------------|
| `user` | Profile, goals, macro/calorie targets |
| `meals` | All logged meals (filtered by date in hooks) |
| `workouts` | Completed workout sessions |
| `weightEntries` | Weight log for progress charts |
| `weeklyPlan` | 7-day training planner |
| `dailyMetrics` | Water, steps, active minutes per day |
| `onboardingComplete` | Whether first-time setup is done |
| `activeWorkout` | In-progress session (not persisted) |

Persisted fields (via `localStorage`): everything except `activeWorkout`.

## Derived data

Values like macros, streak, muscle balance, and recommendations are **computed** in `lib/data/calculations.ts` — never stored directly. This keeps the store as the single source of truth.

## Hooks

| Hook | Returns |
|------|---------|
| `useUser` | Profile, onboarding, setUser |
| `useMeals` | Today's meals, macros, add/remove |
| `useWorkouts` | History, planner, active session actions |
| `useProgress` | Weight trend, body composition, weekly energy |
| `useDailyMetrics` | Water/steps/minutes + increment helpers |
| `useRecommendations` | Computed workout suggestions |

## Provider pattern

`lib/providers/types.ts` defines `FitnessDataProvider` — a CRUD interface for all entities. Implementations:

- **`local-provider.ts`** — delegates to Zustand store (current default)
- **`supabase-provider.ts`** — stub that throws; see BACKEND.md

To swap providers:

1. Implement `FitnessDataProvider` for your backend
2. Replace hook internals or add a context that routes calls to the provider
3. Set `NEXT_PUBLIC_DATA_PROVIDER=supabase` in env

## UI flows

| Component | Trigger |
|-----------|---------|
| `OnboardingFlow` | `!onboardingComplete` |
| `LogFoodSheet` | "Log food" button |
| `ActiveWorkoutScreen` | "Start" on today's planner |
| `AddWeightDialog` | "Log weight" on Progress |
| `SettingsScreen` | Avatar tap on Dashboard |

Overlays are managed by `AppShell` — no extra Next.js routes needed.

## Adding a new feature

1. Add types to `lib/types/fitness.ts`
2. Add store actions in `fitness-store.ts`
3. Create/update a hook in `hooks/`
4. Build UI in `components/screens/` or `components/flows/`
5. If backend-related, add method to `FitnessDataProvider`
