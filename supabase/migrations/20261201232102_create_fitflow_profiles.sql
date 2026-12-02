-- FitFlow profiles: private account data and an explicitly curated public projection.
create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  age smallint check (age between 16 and 100),
  sex text check (sex in ('female', 'male', 'other')),
  weight_kg numeric(5,2) check (weight_kg between 30 and 300),
  height_cm numeric(5,2) check (height_cm between 100 and 240),
  level text check (level in ('beginner', 'intermediate', 'advanced')),
  goal text,
  activity text,
  equipment jsonb not null default '["none"]'::jsonb,
  language text not null default 'fr' check (language in ('fr', 'en', 'es')),
  bio text check (char_length(bio) <= 180),
  sports text[] not null default '{}',
  social_links jsonb not null default '{}'::jsonb check (jsonb_typeof(social_links) = 'object'),
  profile_visibility text not null default 'private' check (profile_visibility in ('private', 'shareable')),
  visibility_settings jsonb not null default '{}'::jsonb check (jsonb_typeof(visibility_settings) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.public_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9][a-z0-9._-]{2,23}$'),
  is_shareable boolean not null default false,
  show_photo boolean not null default false,
  avatar_url text,
  show_name boolean not null default false,
  display_name text,
  show_bio boolean not null default false,
  bio text check (char_length(bio) <= 180),
  show_sports boolean not null default false,
  sports text[] not null default '{}',
  show_level boolean not null default false,
  level text,
  show_social_links boolean not null default false,
  social_links jsonb not null default '{}'::jsonb check (jsonb_typeof(social_links) = 'object'),
  show_sessions boolean not null default false,
  sessions_count integer check (sessions_count is null or sessions_count >= 0),
  show_active_minutes boolean not null default false,
  active_minutes integer check (active_minutes is null or active_minutes >= 0),
  show_streak boolean not null default false,
  active_streak integer check (active_streak is null or active_streak >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint public_profiles_hidden_photo check (show_photo or avatar_url is null),
  constraint public_profiles_hidden_name check (show_name or display_name is null),
  constraint public_profiles_hidden_bio check (show_bio or bio is null),
  constraint public_profiles_hidden_sports check (show_sports or cardinality(sports) = 0),
  constraint public_profiles_hidden_level check (show_level or level is null),
  constraint public_profiles_hidden_socials check (show_social_links or social_links = '{}'::jsonb),
  constraint public_profiles_hidden_sessions check (show_sessions or sessions_count is null),
  constraint public_profiles_hidden_minutes check (show_active_minutes or active_minutes is null),
  constraint public_profiles_hidden_streak check (show_streak or active_streak is null)
);

alter table public.user_profiles enable row level security;
alter table public.public_profiles enable row level security;

revoke all on public.user_profiles from anon, authenticated;
grant select, insert, update, delete on public.user_profiles to authenticated;

drop policy if exists "Users manage their own private profile" on public.user_profiles;
create policy "Users manage their own private profile"
  on public.user_profiles
  for all
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

revoke all on public.public_profiles from anon, authenticated;
grant select on public.public_profiles to anon;
grant select, insert, update, delete on public.public_profiles to authenticated;

drop policy if exists "Shareable profiles are publicly readable" on public.public_profiles;
create policy "Shareable profiles are publicly readable"
  on public.public_profiles
  for select
  to anon, authenticated
  using (is_shareable = true or id = (select auth.uid()));

drop policy if exists "Users create their own public profile" on public.public_profiles;
create policy "Users create their own public profile"
  on public.public_profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Users update their own public profile" on public.public_profiles;
create policy "Users update their own public profile"
  on public.public_profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "Users delete their own public profile" on public.public_profiles;
create policy "Users delete their own public profile"
  on public.public_profiles
  for delete
  to authenticated
  using ((select auth.uid()) = id);

-- Only explicitly shared avatar files are stored in this public bucket.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-avatars', 'profile-avatars', true, 4194304, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users upload their own profile avatar" on storage.objects;
create policy "Users upload their own profile avatar"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'profile-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users update their own profile avatar" on storage.objects;
create policy "Users update their own profile avatar"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'profile-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'profile-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users delete their own profile avatar" on storage.objects;
create policy "Users delete their own profile avatar"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'profile-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
