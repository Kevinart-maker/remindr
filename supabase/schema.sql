-- Run this in the Supabase SQL editor for your project.

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text not null check (type in ('daily', 'weekly', 'monthly')),
  date date not null default current_date,
  done boolean not null default false,
  recurring text check (recurring in ('none', 'daily', 'weekdays')),
  created_at timestamptz not null default now()
);

create index if not exists tasks_type_date_idx on tasks (type, date);

-- This app is single-user with no auth, so RLS is left off for simplicity.
-- Before sharing this app or its anon key with anyone else, add a user_id
-- column + Supabase Auth and RLS policies scoping rows to auth.uid().
alter table tasks disable row level security;
