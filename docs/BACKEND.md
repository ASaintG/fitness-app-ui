# Backend Integration Guide

This document describes how to connect Pulse to **Supabase** (or any similar backend).

## Current state

- All data lives in `localStorage` via Zustand persist
- `lib/providers/supabase-provider.ts` is a **stub** — every method throws `Not implemented`
- `lib/providers/local-provider.ts` shows the expected CRUD surface

## Suggested database schema

```sql
-- Users (extends Supabase auth.users)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  goal text not null check (goal in ('Weight Loss', 'Muscle Gain', 'Maintenance')),
  weight numeric not null,
  height numeric not null,
  calorie_target integer not null,
  protein_target integer not null,
  carbs_target integer not null,
  fat_target integer not null,
  water_target numeric default 3,
  steps_target integer default 10000,
  active_minutes_target integer default 60,
  onboarding_complete boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  name text not null,
  time_label text not null,
  date date not null,
  calories integer not null,
  protein integer not null default 0,
  carbs integer not null default 0,
  fat integer not null default 0,
  created_at timestamptz default now()
);

create table workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  focus text not null,
  completed_at timestamptz not null,
  duration_minutes integer not null,
  volume_kg numeric not null,
  exercises jsonb not null default '[]',
  created_at timestamptz default now()
);

create table weight_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  weight numeric not null,
  date date not null,
  unique(user_id, date)
);

create table daily_metrics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  date date not null,
  water numeric default 0,
  steps integer default 0,
  active_minutes integer default 0,
  unique(user_id, date)
);

-- Row Level Security
alter table profiles enable row level security;
alter table meals enable row level security;
alter table workouts enable row level security;
alter table weight_entries enable row level security;
alter table daily_metrics enable row level security;

create policy "Users own their data" on profiles for all using (auth.uid() = id);
create policy "Users own their meals" on meals for all using (auth.uid() = user_id);
create policy "Users own their workouts" on workouts for all using (auth.uid() = user_id);
create policy "Users own their weights" on weight_entries for all using (auth.uid() = user_id);
create policy "Users own their metrics" on daily_metrics for all using (auth.uid() = user_id);
```

## Integration steps

### 1. Install Supabase client

```bash
pnpm add @supabase/supabase-js
```

### 2. Environment variables

```env
NEXT_PUBLIC_DATA_PROVIDER=supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Implement `createSupabaseProvider()`

Replace the stub in `lib/providers/supabase-provider.ts`:

```typescript
import { createClient } from '@supabase/supabase-js'
import type { FitnessDataProvider } from './types'

export function createSupabaseProvider(): FitnessDataProvider {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  return {
    async getUser() {
      const { data: { user } } = await supabase.auth.getUser()
      const { data } = await supabase.from('profiles').select('*').eq('id', user!.id).single()
      // map to User type...
    },
    // ... implement remaining methods
  }
}
```

### 4. Wire provider into app

Option A: Replace Zustand actions with async provider calls in hooks.

Option B: Sync provider → Zustand on load, Zustand → provider on mutations (optimistic UI).

### 5. Add auth screens

Create `app/login/page.tsx` and protect the main app when `NEXT_PUBLIC_DATA_PROVIDER=supabase`.

## Mapping types

| App type | DB table |
|----------|----------|
| `User` | `profiles` |
| `Meal` | `meals` |
| `WorkoutSession` | `workouts` (+ `exercises` jsonb) |
| `WeightEntry` | `weight_entries` |
| `DailyMetrics` | `daily_metrics` |

## Optional APIs

| Feature | Free API |
|---------|----------|
| Food search | [Open Food Facts](https://world.openfoodfacts.org/data) |
| Exercise library | [wger.de API](https://wger.de/en/software/api) |

These can be called from Next.js API routes without storing data in Supabase initially.
