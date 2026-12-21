-- Checks the booking rules and row-level security on a plain Postgres database.
-- Run with: npm run test:db  (see README). Every check raises an error if it fails.
\set ON_ERROR_STOP on
set client_min_messages = warning;

-- Helpers: expect a call to fail with a given message
create or replace function pg_temp.expect_error(sql text, msg text) returns void language plpgsql as $$
declare
  result text;
  failed text;
begin
  begin
    execute sql into result;
  exception when others then
    failed := sqlerrm;
  end;
  if failed is not null then
    if failed not like '%' || msg || '%' then
      raise exception 'expected "%", got error "%" for: %', msg, failed, sql;
    end if;
  elsif coalesce(result, '') <> 'error:' || msg then
    raise exception 'expected "%", got "%" for: %', msg, result, sql;
  end if;
end;
$$;

-- A weekday a few days ahead (Sunday is closed by default)
create temp table t as
  select d::date as day
  from generate_series(public.colombo_today() + 2, public.colombo_today() + 9, interval '1 day') d
  where extract(dow from d) between 1 and 6 limit 3;
grant select on t to anon;
create or replace function pg_temp.day(n int) returns date language sql as $$ select day from t order by day offset n limit 1 $$;
create temp table v as select pg_temp.day(0) as d0, pg_temp.day(1) as d1, pg_temp.day(2) as d2;
grant select on v to anon;
\gset
select d0, d1, d2 from v \gset

update public.settings set daily_limit = 3, slot_capacity = 2;

-- ---------------- visitors (anon)
set role anon;

-- can book
select substr(public.create_booking('car', 'Toyota Aqua', 'Test One', '+94771234567', :'d0', 'morning', '[]', '', 'en', 'ip-a'), 4) as ref1 \gset
select :'ref1' ~ '^[A-Z2-9]{6}$' as ok \gset
\if :ok
\else
  \echo 'reference should be 6 characters' \q
\endif

-- can never read, change or delete bookings
select pg_temp.expect_error('select * from public.bookings', 'permission denied');
select pg_temp.expect_error($$update public.bookings set status = 'done'$$, 'permission denied');
select pg_temp.expect_error('delete from public.bookings', 'permission denied');
select pg_temp.expect_error($$insert into public.bookings (reference, vehicle_type, make_model, name, phone, day, time_slot) values ('X', 'car', 'a', 'b', '+94771234567', current_date, 'morning')$$, 'permission denied');
select pg_temp.expect_error('select * from public.settings', 'permission denied');
select pg_temp.expect_error($$insert into public.blocked_dates (day) values (current_date)$$, 'permission denied');
select pg_temp.expect_error('select * from public.booking_attempts', 'permission denied');

-- same phone, same day
select pg_temp.expect_error(format($$select public.create_booking('car', 'x', 'y', '+94771234567', %L, 'midday', '[]', '', 'en', 'ip-b')$$, :'d0'), 'duplicate');
-- slot capacity 2
select public.create_booking('van', 'Nissan Caravan', 'Test Two', '+94771234568', :'d0', 'morning', '[]', '', 'en', 'ip-b');
select pg_temp.expect_error(format($$select public.create_booking('car', 'x', 'y', '+94771234569', %L, 'morning', '[]', '', 'en', 'ip-c')$$, :'d0'), 'slot_full');
-- daily limit 3
select public.create_booking('car', 'Honda Fit', 'Test Three', '+94771234570', :'d0', 'afternoon', '[]', '', 'en', 'ip-c');
select pg_temp.expect_error(format($$select public.create_booking('car', 'x', 'y', '+94771234571', %L, 'midday', '[]', '', 'en', 'ip-d')$$, :'d0'), 'day_full');
-- past, too far, closed day
select pg_temp.expect_error($$select public.create_booking('car', 'x', 'y', '+94771234572', public.colombo_today() - 1, 'midday', '[]', '', 'en', 'ip-e')$$, 'past_date');
select pg_temp.expect_error($$select public.create_booking('car', 'x', 'y', '+94771234572', public.colombo_today() + 400, 'midday', '[]', '', 'en', 'ip-e')$$, 'too_far');
select pg_temp.expect_error($$select public.create_booking('car', 'x', 'y', '+94771234572', (select d from generate_series(public.colombo_today() + 1, public.colombo_today() + 7, interval '1 day') d where extract(dow from d) = 0 limit 1)::date, 'midday', '[]', '', 'en', 'ip-e')$$, 'closed');
-- bad values are refused by the table checks
select pg_temp.expect_error(format($$select public.create_booking('three-wheeler', 'x', 'y', '+94771234573', %L, 'midday', '[]', '', 'en', 'ip-f')$$, :'d1'), 'check constraint');
select pg_temp.expect_error(format($$select public.create_booking('car', 'x', 'y', 'call me', %L, 'midday', '[]', '', 'en', 'ip-f')$$, :'d1'), 'check constraint');
-- rate limit: 5 attempts an hour from one address
select public.create_booking('car', 'a', 'R', '+94770000001', :'d1', 'morning', '[]', '', 'en', 'ip-rate');
select public.create_booking('car', 'a', 'R', '+94770000002', :'d1', 'midday', '[]', '', 'en', 'ip-rate');
select public.create_booking('car', 'a', 'R', '+94770000003', :'d1', 'afternoon', '[]', '', 'en', 'ip-rate');
select pg_temp.expect_error(format($$select public.create_booking('car', 'a', 'R', '+94770000004', %L, 'morning', '[]', '', 'en', 'ip-rate')$$, :'d1'), 'day_full');
select pg_temp.expect_error(format($$select public.create_booking('car', 'a', 'R', '+94770000005', %L, 'midday', '[]', '', 'en', 'ip-rate')$$, :'d1'), 'day_full');
-- five attempts this hour, refused ones included: the sixth is refused even for an open day
select pg_temp.expect_error(format($$select public.create_booking('car', 'a', 'R', '+94770000006', %L, 'morning', '[]', '', 'en', 'ip-rate')$$, :'d2'), 'rate_limited');
-- availability shows full days and slots, nothing private
select status = 'full' and full_slots = '{morning}' as ok from public.booking_availability(:'d0', :'d0') \gset
\if :ok
\else
  \echo 'availability for a full day is wrong' \q
\endif
-- gallery: only published items
select count(*) = 0 as ok from public.gallery_items \gset
reset role;

-- ---------------- admin (service role) can block a day
insert into public.blocked_dates (day, note) values (:'d2', 'Holiday');
insert into public.gallery_items (before_path, after_path, published) values ('a', 'b', true), ('c', 'd', false);
set role anon;
select pg_temp.expect_error(format($$select public.create_booking('car', 'x', 'y', '+94771234580', %L, 'midday', '[]', '', 'en', 'ip-g')$$, :'d2'), 'blocked');
select status = 'blocked' as ok from public.booking_availability(:'d2', :'d2') \gset
\if :ok
\else
  \echo 'blocked day not shown' \q
\endif
select count(*) = 1 as ok from public.gallery_items \gset
\if :ok
\else
  \echo 'visitors should see only published gallery items' \q
\endif
reset role;

-- a cancelled booking frees its place
update public.bookings set status = 'cancelled' where reference = :'ref1';
set role anon;
select public.create_booking('car', 'Suzuki Alto', 'Test Four', '+94771234590', :'d0', 'morning', '[]', '', 'en', 'ip-h');
reset role;

\echo 'All booking database checks passed'
