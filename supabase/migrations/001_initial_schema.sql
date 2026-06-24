-- ============================================================
-- Campus Connect — Supabase Database Schema
-- Run this in your Supabase SQL editor (Dashboard → SQL Editor)
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ── profiles ─────────────────────────────────────────────────────
-- Extends Supabase auth.users (created automatically on sign-up)
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  name        text not null,
  email       text,
  college     text,
  branch      text,
  year        text,
  bio         text,
  avatar_url  text,
  github_url  text,
  linkedin_url text,
  portfolio_url text,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- ── skill_tags ────────────────────────────────────────────────────
create table if not exists public.skill_tags (
  id       uuid primary key default uuid_generate_v4(),
  name     text not null unique,
  category text  -- e.g. 'Engineering', 'Design', 'Soft Skills'
);

-- Seed common skill tags
insert into public.skill_tags (name, category) values
  ('Python',           'Engineering'),
  ('JavaScript',       'Engineering'),
  ('TypeScript',       'Engineering'),
  ('React',            'Engineering'),
  ('Node.js',          'Engineering'),
  ('FastAPI',          'Engineering'),
  ('PostgreSQL',       'Engineering'),
  ('MongoDB',          'Engineering'),
  ('Machine Learning', 'Engineering'),
  ('Deep Learning',    'Engineering'),
  ('Computer Vision',  'Engineering'),
  ('NLP',              'Engineering'),
  ('iOS Development',  'Engineering'),
  ('Android Dev',      'Engineering'),
  ('Flutter',          'Engineering'),
  ('UI/UX Design',     'Design'),
  ('Figma',            'Design'),
  ('Graphic Design',   'Design'),
  ('Video Editing',    'Creative'),
  ('Content Writing',  'Creative'),
  ('Photography',      'Creative'),
  ('Public Speaking',  'Soft Skills'),
  ('Project Management','Soft Skills'),
  ('Data Analysis',    'Engineering'),
  ('DevOps',           'Engineering'),
  ('Cybersecurity',    'Engineering'),
  ('Blockchain',       'Engineering'),
  ('AR/VR',            'Engineering'),
  ('Game Dev',         'Engineering'),
  ('Research',         'Soft Skills')
on conflict (name) do nothing;

-- ── user_skills (junction) ────────────────────────────────────────
create table if not exists public.user_skills (
  user_id  uuid references public.profiles(id) on delete cascade,
  skill_id uuid references public.skill_tags(id) on delete cascade,
  primary key (user_id, skill_id)
);

-- ── projects ──────────────────────────────────────────────────────
create table if not exists public.projects (
  id           uuid primary key default uuid_generate_v4(),
  title        text not null,
  description  text not null,
  category     text not null check (category in ('Hackathon','Academic','Personal','Open Source')),
  status       text not null default 'Open' check (status in ('Open','In Progress','Completed','Closed')),
  creator_id   uuid not null references public.profiles(id) on delete cascade,
  slots_total  integer not null default 4,
  slots_filled integer not null default 0,
  deadline     date,
  github_url   text,
  external_url text,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

-- ── project_skills (junction) ────────────────────────────────────
create table if not exists public.project_skills (
  project_id uuid references public.projects(id) on delete cascade,
  skill_id   uuid references public.skill_tags(id) on delete cascade,
  primary key (project_id, skill_id)
);

-- ── applications ─────────────────────────────────────────────────
create table if not exists public.applications (
  id           uuid primary key default uuid_generate_v4(),
  project_id   uuid not null references public.projects(id) on delete cascade,
  applicant_id uuid not null references public.profiles(id) on delete cascade,
  status       text not null default 'pending' check (status in ('pending','approved','rejected')),
  message      text default '',
  created_at   timestamptz default now(),
  updated_at   timestamptz default now(),
  unique (project_id, applicant_id)
);

-- ── team_members (junction) ──────────────────────────────────────
create table if not exists public.team_members (
  project_id uuid references public.projects(id) on delete cascade,
  user_id    uuid references public.profiles(id) on delete cascade,
  role       text not null default 'member' check (role in ('owner','member')),
  joined_at  timestamptz default now(),
  primary key (project_id, user_id)
);

-- ============================================================
-- Row Level Security (RLS) Policies
-- ============================================================
alter table public.profiles      enable row level security;
alter table public.skill_tags    enable row level security;
alter table public.user_skills   enable row level security;
alter table public.projects      enable row level security;
alter table public.project_skills enable row level security;
alter table public.applications  enable row level security;
alter table public.team_members  enable row level security;

-- profiles: anyone can read, only owner can write
create policy "Profiles are publicly readable" on public.profiles
  for select using (true);
create policy "Users can insert their own profile" on public.profiles
  for insert with check (auth.uid() = id);
create policy "Users can update their own profile" on public.profiles
  for update using (auth.uid() = id);

-- skill_tags: public read, service role inserts
create policy "Skill tags are publicly readable" on public.skill_tags
  for select using (true);

-- user_skills: public read, owner write
create policy "User skills publicly readable" on public.user_skills
  for select using (true);
create policy "Users manage their own skills" on public.user_skills
  for all using (auth.uid() = user_id);

-- projects: public read, creator write
create policy "Projects publicly readable" on public.projects
  for select using (true);
create policy "Authenticated users can create projects" on public.projects
  for insert with check (auth.uid() = creator_id);
create policy "Creators can update their projects" on public.projects
  for update using (auth.uid() = creator_id);

-- project_skills: public read
create policy "Project skills publicly readable" on public.project_skills
  for select using (true);

-- applications: applicant + creator can read, applicant can insert
create policy "Applicants see their own applications" on public.applications
  for select using (
    auth.uid() = applicant_id
    or auth.uid() = (select creator_id from public.projects where id = project_id)
  );
create policy "Authenticated users can apply" on public.applications
  for insert with check (auth.uid() = applicant_id);
create policy "Creators can update application status" on public.applications
  for update using (
    auth.uid() = (select creator_id from public.projects where id = project_id)
  );

-- team_members: public read
create policy "Team members publicly readable" on public.team_members
  for select using (true);

-- ============================================================
-- Auto-create profile on auth sign-up (trigger)
-- ============================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();