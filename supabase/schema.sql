-- Run this SQL in your Supabase Dashboard -> SQL Editor
-- Creates the public.users table and Row Level Security policies
-- (No webhooks or auth.users triggers required — new users are saved by the app on first sign-in)

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  avatar_url text,
  provider text not null default 'email',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.users enable row level security;

-- Allow users to read their own profile
create policy "Users can view their own record"
  on public.users
  for select
  using (auth.uid() = id);

-- Allow authenticated users to insert their own record on first sign-in
create policy "Users can insert their own record"
  on public.users
  for insert
  with check (auth.uid() = id);

-- Allow users to update their own record
create policy "Users can update their own record"
  on public.users
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);
