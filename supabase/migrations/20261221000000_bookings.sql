-- Bookings, opening rules and the before/after gallery.
--
-- Security model
--   * Row-level security is on for every table.
--   * Visitors (the "anon" role) can never read, change or delete a booking.
--     They can only call create_booking() and booking_availability(), which run
--     with the owner's rights, check every rule and return nothing private.
--   * Visitors can read published gallery items, nothing else.
--   * The admin pages use the service-role key on the server only. It bypasses RLS.


-- ---------------------------------------------------------------- tables

create table if not exists public.settings (
  id boolean primary key default true check (id),
  daily_limit int not null default 4 check (daily_limit between 0 and 100),
  slot_capacity int not null default 2 check (slot_capacity between 0 and 50),
  -- 0 = Sunday ... 6 = Saturday
  closed_weekdays int[] not null default '{0}',
  booking_days_ahead int not null default 90 check (booking_days_ahead between 1 and 365),
  updated_at timestamptz not null default now()
);
insert into public.settings (id) values (true) on conflict do nothing;

create table if not exists public.blocked_dates (
  day date primary key,
  note text check (char_length(note) <= 200),
  created_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'done', 'cancelled')),
  vehicle_type text not null
    check (vehicle_type in ('car', 'suv', 'van', 'pickup', 'motorbike', 'bus', 'lorry')),
  make_model text not null check (char_length(make_model) between 1 and 80),
  name text not null check (char_length(name) between 1 and 80),
  phone text not null check (phone ~ '^\+?[0-9]{9,15}$'),
  day date not null,
  time_slot text not null check (time_slot in ('morning', 'midday', 'afternoon')),
  services jsonb not null default '[]'::jsonb check (jsonb_typeof(services) = 'array'),
  notes text check (char_length(notes) <= 600),
  locale text not null default 'en' check (locale in ('en', 'si', 'ta')),
  admin_note text check (char_length(admin_note) <= 600),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists bookings_day_idx on public.bookings (day, time_slot) where status in ('pending', 'confirmed');
create index if not exists bookings_created_idx on public.bookings (created_at desc);

-- One row per booking attempt, keyed by a salted hash of the visitor's IP. Used for rate limiting only.
create table if not exists public.booking_attempts (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists booking_attempts_ip_idx on public.booking_attempts (ip_hash, created_at desc);

create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  before_path text not null,
  after_path text not null,
  caption text check (char_length(caption) <= 160),
  alt_before text not null default '' check (char_length(alt_before) <= 200),
  alt_after text not null default '' check (char_length(alt_after) <= 200),
  published boolean not null default false,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- row-level security

alter table public.settings enable row level security;
alter table public.blocked_dates enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_attempts enable row level security;
alter table public.gallery_items enable row level security;

-- Supabase grants table rights to anon/authenticated by default. Take them away;
-- RLS stays on as a second lock.
revoke all on public.settings, public.blocked_dates, public.bookings, public.booking_attempts, public.gallery_items
  from anon, authenticated;

grant select on public.gallery_items to anon, authenticated;
drop policy if exists "Published gallery items are public" on public.gallery_items;
create policy "Published gallery items are public" on public.gallery_items
  for select to anon, authenticated using (published);

-- No policies on bookings, settings, blocked_dates or booking_attempts:
-- with RLS on and no policy, anon and authenticated can do nothing with them.

-- ---------------------------------------------------------------- functions

create or replace function public.colombo_today() returns date
language sql stable set search_path = '' as $$
  select (now() at time zone 'Asia/Colombo')::date
$$;

-- Availability for a range of days, without revealing any booking.
-- status: open | full | blocked | closed | out_of_range ; full_slots lists slots with no room left.
create or replace function public.booking_availability(p_from date, p_to date)
returns table (day date, status text, full_slots text[])
language plpgsql stable security definer set search_path = '' as $$
declare
  s public.settings;
  today date := public.colombo_today();
begin
  if p_to < p_from or p_to - p_from > 62 then
    raise exception 'range' using errcode = '22023';
  end if;
  select * into s from public.settings where id;
  return query
  with days as (
    select d::date as day from generate_series(p_from, p_to, interval '1 day') d
  ), counts as (
    select b.day, b.time_slot, count(*)::int as n
    from public.bookings b
    where b.day between p_from and p_to and b.status in ('pending', 'confirmed')
    group by b.day, b.time_slot
  )
  select
    d.day,
    case
      when d.day < today or d.day > today + s.booking_days_ahead then 'out_of_range'
      when extract(dow from d.day)::int = any (s.closed_weekdays) then 'closed'
      when exists (select 1 from public.blocked_dates x where x.day = d.day) then 'blocked'
      when coalesce((select sum(c.n) from counts c where c.day = d.day), 0) >= s.daily_limit then 'full'
      else 'open'
    end,
    coalesce(
      (select array_agg(c.time_slot order by c.time_slot) from counts c where c.day = d.day and c.n >= s.slot_capacity),
      '{}'::text[]
    )
  from days d
  order by d.day;
end;
$$;

-- Creates a booking if every rule allows it.
-- Returns 'ok:<reference>' or 'error:<reason>', one of:
--   rate_limited, past_date, too_far, closed, blocked, day_full, slot_full, duplicate
-- Rule failures are returned rather than raised, so the attempt still counts towards the rate limit.
create or replace function public.create_booking(
  p_vehicle_type text,
  p_make_model text,
  p_name text,
  p_phone text,
  p_day date,
  p_time_slot text,
  p_services jsonb,
  p_notes text,
  p_locale text,
  p_ip_hash text
) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare
  s public.settings;
  today date := public.colombo_today();
  ref text;
  day_count int;
  slot_count int;
begin
  -- Rate limit: at most 5 attempts per hour and 12 per day from one address
  if p_ip_hash is not null and p_ip_hash <> '' then
    if (select count(*) from public.booking_attempts a where a.ip_hash = p_ip_hash and a.created_at > now() - interval '1 hour') >= 5
       or (select count(*) from public.booking_attempts a where a.ip_hash = p_ip_hash and a.created_at > now() - interval '1 day') >= 12 then
      return 'error:rate_limited';
    end if;
    insert into public.booking_attempts (ip_hash) values (p_ip_hash);
    delete from public.booking_attempts a where a.created_at < now() - interval '2 days';
  end if;

  select * into s from public.settings where id;

  if p_day < today then return 'error:past_date'; end if;
  if p_day > today + s.booking_days_ahead then return 'error:too_far'; end if;
  if extract(dow from p_day)::int = any (s.closed_weekdays) then return 'error:closed'; end if;
  if exists (select 1 from public.blocked_dates x where x.day = p_day) then return 'error:blocked'; end if;

  -- One booking at a time per day, so two visitors cannot take the last place together
  perform pg_advisory_xact_lock(hashtext('booking-day'), (p_day - date '2000-01-01'));

  if exists (
    select 1 from public.bookings b
    where b.day = p_day and b.phone = p_phone and b.status in ('pending', 'confirmed')
  ) then
    return 'error:duplicate';
  end if;

  select count(*), count(*) filter (where b.time_slot = p_time_slot)
    into day_count, slot_count
    from public.bookings b
    where b.day = p_day and b.status in ('pending', 'confirmed');
  if day_count >= s.daily_limit then return 'error:day_full'; end if;
  if slot_count >= s.slot_capacity then return 'error:slot_full'; end if;

  loop
    -- Short, easy to read out: no 0/O or 1/I
    ref := (
      select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + (get_byte(r, i) % 32), 1), '')
      from (select uuid_send(gen_random_uuid()) as r) g, generate_series(0, 5) i
    );
    exit when not exists (select 1 from public.bookings b where b.reference = ref);
  end loop;

  insert into public.bookings (reference, vehicle_type, make_model, name, phone, day, time_slot, services, notes, locale)
  values (ref, p_vehicle_type, p_make_model, p_name, p_phone, p_day, p_time_slot, coalesce(p_services, '[]'::jsonb),
          nullif(p_notes, ''), coalesce(p_locale, 'en'));
  return 'ok:' || ref;
end;
$$;

revoke all on function public.create_booking(text, text, text, text, date, text, jsonb, text, text, text) from public;
revoke all on function public.booking_availability(date, date) from public;
grant execute on function public.create_booking(text, text, text, text, date, text, jsonb, text, text, text) to anon, authenticated, service_role;
grant execute on function public.booking_availability(date, date) to anon, authenticated, service_role;

create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists bookings_touch on public.bookings;
create trigger bookings_touch before update on public.bookings
  for each row execute function public.touch_updated_at();
drop trigger if exists settings_touch on public.settings;
create trigger settings_touch before update on public.settings
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- storage (Supabase only)

do $$
begin
  if exists (select 1 from pg_namespace where nspname = 'storage') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('gallery', 'gallery', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
    on conflict (id) do nothing;
  end if;
end;
$$;
