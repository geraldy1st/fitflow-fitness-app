alter table public.user_profiles
  add column if not exists theme_mode text not null default 'system'
  check (theme_mode in ('light', 'dark', 'system'));
