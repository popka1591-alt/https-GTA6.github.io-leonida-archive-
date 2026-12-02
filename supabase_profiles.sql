-- Run this in Supabase SQL Editor
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (char_length(username) between 3 and 24),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "Users can read their own profile" on public.profiles
 for select using (auth.uid() = id);
create policy "Users can create their own profile" on public.profiles
 for insert with check (auth.uid() = id);
create policy "Users can update their own profile" on public.profiles
 for update using (auth.uid() = id) with check (auth.uid() = id);
