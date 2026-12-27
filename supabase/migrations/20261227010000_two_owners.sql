-- Our Ranch, 1: one private world, two people it belongs to, and nobody else.
--
-- Everything's kept in the schema `ranch`, which the API doesn't expose. Nobody signed in or
-- not has any right to its tables. The only way in is a handful of functions in `public`,
-- each a plain wrapper (it runs as the caller) round a private one that says who's asking
-- from their sign-in (auth.uid(), never from anything they send), checks they live here,
-- and does one thing.

create schema ranch;
revoke all on schema ranch from public;
grant usage on schema ranch to authenticated;                              -- (to call the private functions they're allowed to, and nothing else: no table is theirs to touch)
alter default privileges in schema ranch revoke all on tables from public, anon, authenticated;
alter default privileges in schema ranch revoke execute on functions from public;

-- ---------------------------------------------------------------- what there is
create table ranch.worlds (
  id uuid primary key default gen_random_uuid(),
  schema int not null default 1,                                             -- what a snapshot looks like
  need int not null default 1,                                               -- the oldest build of the game that may still come in
  rev bigint not null default 1 check (rev > 0),                             -- goes up by one with every change that lasts
  tz text not null default 'UTC',
  map text not null default 'home-1',
  open_beds int not null default 6 check (open_beds between 0 and 16),
  key uuid not null default gen_random_uuid(),                               -- which live channels are the ones in use: new whenever somebody comes in
  made timestamptz not null default now()
);
create table ranch.members (
  world_id uuid not null references ranch.worlds on delete cascade,
  user_id uuid not null unique references auth.users on delete cascade,      -- (one ranch to an account, for now)
  seat text not null check (seat in ('her', 'alec')),
  name text not null check (char_length(name) between 1 and 24),
  look jsonb,
  session uuid,                                                              -- the one phone that's in as them
  gen int not null default 0,
  seen bigint not null default 1,                                            -- the last change they've been told about
  last_at timestamptz,
  primary key (world_id, user_id),
  unique (world_id, seat)
);
create table ranch.crops (crop text primary key, grow int not null check (grow > 0), yields int not null check (yields > 0));
insert into ranch.crops values ('radish', 300, 2), ('carrot', 900, 2), ('strawberry', 3600, 3), ('pumpkin', 14400, 1), ('lavender', 7200, 3),
  ('sunflower', 21600, 2), ('dewberry', 28800, 3), ('moonbloom', 28800, 2), ('honeymelon', 86400, 1), ('starlily', 172800, 1);
create table ranch.beds (
  world_id uuid not null references ranch.worlds on delete cascade,
  bed int not null check (bed between 0 and 15),
  v int not null default 1,
  planting text,                                                             -- this one planting, whatever was there before
  crop text references ranch.crops,
  left_s int not null default 0 check (left_s >= 0),                         -- how much growing it has left to do, from when it was watered
  watered timestamptz,
  by_seat text, wet_by text,
  primary key (world_id, bed),
  check ((planting is null) = (crop is null)), check (planting is not null or watered is null)
);
create table ranch.basket (
  world_id uuid not null references ranch.worlds on delete cascade,
  item text not null check (item ~ '^(seed_)?[a-z]+$'),
  n int not null check (n >= 0),
  primary key (world_id, item)
);
alter table ranch.worlds enable row level security;
alter table ranch.members enable row level security;
alter table ranch.crops enable row level security;
alter table ranch.beds enable row level security;
alter table ranch.basket enable row level security;
revoke all on all tables in schema ranch from public, anon, authenticated;

-- ---------------------------------------------------------------- small things
create function ranch.no(code text) returns void language plpgsql set search_path = '' as $$ begin raise exception '%', code using errcode = 'P0001'; end $$;
create function ranch.ms(t timestamptz) returns bigint language sql immutable set search_path = '' as $$ select pg_catalog.floor(extract(epoch from t) * 1000)::bigint $$;
create function ranch.other(seat text) returns text language sql immutable set search_path = '' as $$ select case seat when 'her' then 'alec' else 'her' end $$;
-- the order the beds are dug in, by their number on the map
create function ranch.bed_order() returns int[] language sql immutable set search_path = '' as $$ select array[5,6,9,10,4,7,8,11,1,2,13,14,0,3,12,15] $$;
create function ranch.topic(w uuid, k uuid, last text) returns text language sql immutable set search_path = '' as $$ select 'ranch:' || w || ':' || k || ':' || last $$;
-- a word to whoever's here, sent only if the whole change goes in
create function ranch.tell(w uuid, k uuid, body jsonb) returns void language sql set search_path = '' as $$
  select realtime.send(body || pg_catalog.jsonb_build_object('key', k), 'news', ranch.topic(w, k, 'news'), true) $$;

-- ---------------------------------------------------------------- who's asking
-- Their place here, or a stop. s: the session they came in with. Another phone coming in as
-- them ends it, and then there's nothing this one can do.
create function ranch.me(w uuid, s uuid) returns ranch.members language plpgsql set search_path = '' as $$
declare m ranch.members; u uuid := auth.uid();
begin
  if u is null then perform ranch.no('signed_out'); end if;
  select * into m from ranch.members where world_id = w and user_id = u;
  if not found then perform ranch.no('stranger'); end if;
  if s is null or m.session is distinct from s then perform ranch.no('taken'); end if;
  return m;
end $$;
-- the same, with the ranch held still till this change is done: one at a time, in turn. They're
-- asked again once it's their turn, as somebody may have come in as them while they waited.
create function ranch.my_turn(w uuid, s uuid) returns ranch.members language plpgsql set search_path = '' as $$
begin
  perform ranch.me(w, s);
  perform 1 from ranch.worlds where id = w for update;
  return ranch.me(w, s);
end $$;

-- ---------------------------------------------------------------- the ranch as it is
create function ranch.beds_now(w uuid) returns jsonb language sql stable set search_path = '' as $$
  select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('b', bed, 'v', v, 'id', planting, 'crop', crop, 'left', left_s, 'at', ranch.ms(watered), 'by', by_seat, 'wet', wet_by) order by bed) from ranch.beds where world_id = w $$;
create function ranch.basket_now(w uuid) returns jsonb language sql stable set search_path = '' as $$
  select coalesce(pg_catalog.jsonb_object_agg(item, n) filter (where n > 0), '{}'::jsonb) from ranch.basket where world_id = w $$;
create function ranch.picture(m ranch.members) returns jsonb language plpgsql stable set search_path = '' as $$
declare w ranch.worlds; o ranch.members;
begin
  select * into strict w from ranch.worlds where id = m.world_id;
  select * into o from ranch.members where world_id = m.world_id and seat <> m.seat;
  return pg_catalog.jsonb_build_object('schema', w.schema, 'rev', w.rev, 'now', ranch.ms(pg_catalog.clock_timestamp()), 'key', w.key, 'open', w.open_beds, 'order', pg_catalog.to_jsonb(ranch.bed_order()),
    'me', pg_catalog.jsonb_build_object('seat', m.seat, 'name', m.name, 'look', m.look, 'seen', m.seen, 'gen', m.gen),
    'other', pg_catalog.jsonb_build_object('seat', o.seat, 'name', o.name, 'look', o.look, 'gen', o.gen),
    'beds', ranch.beds_now(w.id), 'basket', ranch.basket_now(w.id), 'events', '[]'::jsonb);
end $$;

-- ---------------------------------------------------------------- the private ones: come in, look, still there?, and go
create function ranch.do_join(client int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare m ranch.members; w ranch.worlds; was uuid;
begin
  if auth.uid() is null then perform ranch.no('signed_out'); end if;
  select * into m from ranch.members where user_id = auth.uid();
  if not found then perform ranch.no('stranger'); end if;
  select * into w from ranch.worlds where id = m.world_id for update;
  if client is null or client < w.need then perform ranch.no('update'); end if;
  was := w.key;
  update ranch.worlds set key = gen_random_uuid() where id = w.id returning * into w;
  update ranch.members set session = gen_random_uuid(), gen = gen + 1, last_at = pg_catalog.clock_timestamp() where user_id = m.user_id returning * into m;
  perform ranch.tell(w.id, was, '{"kind":"moved"}');                          -- (whoever's still here finds out the new channels by asking, and an old phone of theirs can't)
  return pg_catalog.jsonb_build_object('world', w.id, 'seat', m.seat, 'session', m.session, 'gen', m.gen, 'key', w.key, 'snapshot', ranch.picture(m));
end $$;
create function ranch.do_snapshot(w uuid, s uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
begin return ranch.picture(ranch.me(w, s)); end $$;
create function ranch.do_check(w uuid, s uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare m ranch.members := ranch.me(w, s); x ranch.worlds;
begin
  update ranch.members set last_at = pg_catalog.clock_timestamp() where user_id = m.user_id and last_at < pg_catalog.clock_timestamp() - interval '8 seconds';
  select * into x from ranch.worlds where id = w;
  return pg_catalog.jsonb_build_object('rev', x.rev, 'key', x.key, 'need', x.need, 'now', ranch.ms(pg_catalog.clock_timestamp()), 'gen', (select gen from ranch.members where world_id = w and seat <> m.seat));
end $$;
create function ranch.do_leave(w uuid, s uuid) returns void language plpgsql security definer set search_path = '' as $$
declare m ranch.members := ranch.my_turn(w, s);
begin update ranch.members set session = null where user_id = m.user_id; end $$;

-- ---------------------------------------------------------------- the live channels: where they are, waves, "come see"
-- ranch:<world>:<key>:<seat>  that seat speaks, both hear.   ranch:<world>:<key>:news  the ranch speaks, both hear.
create function ranch.may(topic text, speak boolean) returns boolean language plpgsql stable security definer set search_path = '' as $$
declare p text[] := pg_catalog.string_to_array(topic, ':');
begin
  if auth.uid() is null or pg_catalog.array_length(p, 1) is distinct from 4 or p[1] <> 'ranch' then return false; end if;
  return exists (select 1 from ranch.members m join ranch.worlds w on w.id = m.world_id
    where m.user_id = auth.uid() and m.session is not null and w.id::text = p[2] and w.key::text = p[3] and (case when speak then p[4] = m.seat else p[4] in ('her', 'alec', 'news') end));
end $$;
create policy "ranch: the two of them hear" on realtime.messages for select to authenticated
  using (extension in ('broadcast', 'presence') and ranch.may((select realtime.topic()), false));
create policy "ranch: each speaks from their own seat" on realtime.messages for insert to authenticated
  with check (extension in ('broadcast', 'presence') and ranch.may((select realtime.topic()), true));

-- ---------------------------------------------------------------- the way in from outside
create function public.ranch_join(client int) returns jsonb language sql security invoker set search_path = '' as $$ select ranch.do_join(client) $$;
create function public.ranch_snapshot(world uuid, session uuid) returns jsonb language sql security invoker set search_path = '' as $$ select ranch.do_snapshot(world, session) $$;
create function public.ranch_check(world uuid, session uuid) returns jsonb language sql security invoker set search_path = '' as $$ select ranch.do_check(world, session) $$;
create function public.ranch_leave(world uuid, session uuid) returns void language sql security invoker set search_path = '' as $$ select ranch.do_leave(world, session) $$;
revoke all on all functions in schema ranch from public, anon, authenticated;
grant execute on function ranch.do_join(int), ranch.do_snapshot(uuid, uuid), ranch.do_check(uuid, uuid), ranch.do_leave(uuid, uuid), ranch.may(text, boolean) to authenticated;
revoke all on function public.ranch_join(int), public.ranch_snapshot(uuid, uuid), public.ranch_check(uuid, uuid), public.ranch_leave(uuid, uuid) from public, anon;
grant execute on function public.ranch_join(int), public.ranch_snapshot(uuid, uuid), public.ranch_check(uuid, uuid), public.ranch_leave(uuid, uuid) to authenticated;

-- ---------------------------------------------------------------- making one: whoever runs the database, by hand. No client can
create function ranch.make_world(her uuid, alec uuid, her_name text, alec_name text, her_look jsonb default null) returns uuid language plpgsql set search_path = '' as $$
declare w uuid;
begin
  insert into ranch.worlds default values returning id into w;
  insert into ranch.members (world_id, user_id, seat, name, look) values (w, her, 'her', her_name, her_look), (w, alec, 'alec', alec_name, null);
  insert into ranch.beds (world_id, bed) select w, b from pg_catalog.generate_series(0, 15) b;
  -- Hazel's old strawberries: one ripe, one halfway there and thirsty
  update ranch.beds set planting = 'hazel-ripe', crop = 'strawberry', left_s = 0, watered = pg_catalog.clock_timestamp() where world_id = w and bed = 5;
  update ranch.beds set planting = 'hazel-half', crop = 'strawberry', left_s = 1800 where world_id = w and bed = 6;
  insert into ranch.basket values (w, 'seed_radish', 4), (w, 'seed_carrot', 3), (w, 'seed_strawberry', 2);
  return w;
end $$;
revoke all on function ranch.make_world(uuid, uuid, text, text, jsonb) from public, anon, authenticated;
