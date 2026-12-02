alter table public.user_profiles
  add column if not exists show_set_complete_button boolean not null default true,
  add column if not exists tabata_work_seconds smallint not null default 20 check (tabata_work_seconds between 5 and 300),
  add column if not exists tabata_rest_seconds smallint not null default 10 check (tabata_rest_seconds between 0 and 180),
  add column if not exists tabata_sound_enabled boolean not null default true;