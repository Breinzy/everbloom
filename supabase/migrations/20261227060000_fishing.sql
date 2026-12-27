-- Our Ranch, 6: two rods, a way to point one out to each other, and a page of what's in the pond.
--
-- What's on the line is settled here when the line goes in. A place somebody's pointed out gives
-- the fish that lives there, and whoever pointed is written down with the cast, from the ranch's
-- own record and never from what the phone says. Landing it happens once.

alter table ranch.worlds add column motif timestamptz;                         -- when the pond page was filled, and the little fish went on the lantern
create table ranch.species (species text primary key, least_cm int not null, most_cm int not null, ripple text unique);
insert into ranch.species values ('goldfish', 6, 15, 'reeds'), ('bluegill', 10, 20, 'open'), ('carp', 30, 70, null);
create table ranch.markers (
  world_id uuid not null references ranch.worlds on delete cascade, seat text not null check (seat in ('her', 'alec')),
  id uuid not null default gen_random_uuid(), spot text not null references ranch.species (ripple), primary key (world_id, seat)
);
create table ranch.casts (
  world_id uuid not null references ranch.worlds on delete cascade, seat text not null check (seat in ('her', 'alec')),
  id uuid not null default gen_random_uuid(), species text not null references ranch.species, helper text check (helper <> seat),
  size int not null, rod int not null check (rod in (0, 1)), at int[] not null, primary key (world_id, seat)
);
create table ranch.catches (
  cast_id uuid primary key, world_id uuid not null references ranch.worlds on delete cascade, seat text not null, species text not null references ranch.species,
  helper text, size int not null, t timestamptz not null
);
create table ranch.discoveries (
  world_id uuid not null references ranch.worlds on delete cascade, species text not null references ranch.species,
  by_seat text not null, spotted_by text, t timestamptz not null, primary key (world_id, species)
);
do $$ declare t text; begin foreach t in array array['species', 'markers', 'casts', 'catches', 'discoveries'] loop
  execute format('alter table ranch.%I enable row level security', t); execute format('revoke all on ranch.%I from public, anon, authenticated', t); end loop; end $$;

create function ranch.act_mark(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare n uuid := gen_random_uuid();
begin
  perform ranch.only(a, 'spot');
  if not exists (select 1 from ranch.species where ripple = a->>'spot') then perform ranch.no('bad_request'); end if;
  if (select state from ranch.projects where world_id = m.world_id and site = 'spot') <> 'built' then return '{"ok": false, "code": "unbuilt"}'; end if;
  insert into ranch.markers as k (world_id, seat, id, spot) values (m.world_id, m.seat, n, a->>'spot') on conflict (world_id, seat) do update set id = n, spot = excluded.spot;
  perform ranch.bump(m.world_id);
  return pg_catalog.jsonb_build_object('ok', true, 'id', n);
end $$;
create function ranch.act_unmark(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
begin
  perform ranch.only(a, 'kind');
  delete from ranch.markers where world_id = m.world_id and seat = m.seat;
  if found then perform ranch.bump(m.world_id); end if;
  return '{"ok": true}';
end $$;
create function ranch.act_cast(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare k ranch.markers; s ranch.species; c ranch.casts; o ranch.members; aim int[] := ranch.spot(a->'at'); rod int := ranch.whole(a->'rod'); who text;
begin
  perform ranch.only(a, 'rod', 'at', 'markId', 'spot');
  if aim is null or rod is null or rod > 1 or ranch.far(aim, array[685, 470]) > 75 or pg_catalog.jsonb_typeof(coalesce(a->'markId', 'null')) not in ('null', 'string')
    or (a->>'spot' is not null and (a->>'markId' is not null or not exists (select 1 from ranch.species where ripple = a->>'spot'))) then perform ranch.no('bad_request'); end if;
  if (select state from ranch.projects where world_id = m.world_id and site = 'spot') <> 'built' then return '{"ok": false, "code": "unbuilt"}'; end if;
  if a->>'markId' is not null then
    select * into k from ranch.markers where world_id = m.world_id and id::text = a->>'markId' for update;
    if not found then return '{"ok": false, "code": "gone"}'; end if;
    if k.seat <> m.seat then
      select * into strict o from ranch.members where world_id = m.world_id and seat = k.seat;
      if o.session is null or o.last_at < pg_catalog.clock_timestamp() - interval '60 seconds' then return '{"ok": false, "code": "gone"}'; end if;       -- (they've gone: nobody's thanked for being somewhere they weren't)
      who := k.seat;
    end if;
    delete from ranch.markers where world_id = m.world_id and seat = k.seat;
    select * into strict s from ranch.species where ripple = k.spot;
  elsif a->>'spot' is not null then                                              -- a ripple somebody's picked for themselves
    select * into strict s from ranch.species where ripple = a->>'spot';
    delete from ranch.markers x where x.world_id = m.world_id and x.seat = m.seat and x.spot = a->>'spot';
  else select * into strict s from ranch.species order by pg_catalog.random() limit 1; end if;
  delete from ranch.casts where world_id = m.world_id and seat = m.seat;
  insert into ranch.casts (world_id, seat, species, helper, size, rod, at) values (m.world_id, m.seat, s.species, who,
    pg_catalog.round(s.least_cm + (s.most_cm - s.least_cm) * (pg_catalog.random() + pg_catalog.random()) / 2)::int, rod, aim) returning * into c;
  perform ranch.bump(m.world_id);
  return pg_catalog.jsonb_build_object('ok', true, 'cast', pg_catalog.jsonb_build_object('id', c.id, 'species', c.species, 'helper', c.helper, 'size', c.size, 'rod', c.rod, 'at', c.at));
end $$;
create function ranch.act_drop(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
begin
  perform ranch.only(a, 'castId');
  delete from ranch.casts where world_id = m.world_id and seat = m.seat and id::text = a->>'castId';
  if found then perform ranch.bump(m.world_id); end if;
  return '{"ok": true}';
end $$;
-- landed, written down and let go again. The first of each kind is a discovery, and the third
-- discovery puts the fish on the lantern, there and then
create function ranch.act_land(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare c ranch.casts; first_ boolean; all_ boolean := false; t timestamptz := pg_catalog.clock_timestamp();
begin
  perform ranch.only(a, 'castId');
  delete from ranch.casts where world_id = m.world_id and seat = m.seat and id::text = a->>'castId' returning * into c;
  if not found then return '{"ok": false, "code": "gone"}'; end if;
  insert into ranch.catches values (c.id, m.world_id, m.seat, c.species, c.helper, c.size, t);
  insert into ranch.discoveries values (m.world_id, c.species, m.seat, c.helper, t) on conflict do nothing;
  first_ := found;
  if first_ and (select count(*) from ranch.discoveries where world_id = m.world_id) = (select count(*) from ranch.species) then
    update ranch.worlds set motif = t where id = m.world_id and motif is null;
    all_ := found;
  end if;
  perform ranch.note(m, 'catch', c.species, pg_catalog.jsonb_build_object('size', c.size, 'helper', c.helper, 'first', first_, 'all', all_), array[673, 530]);
  return pg_catalog.jsonb_build_object('ok', true, 'species', c.species, 'size', c.size, 'helper', c.helper, 'first', first_, 'all', all_);
end $$;
create or replace function ranch.turn(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
begin
  case a->>'kind'
    when 'harvest' then return ranch.act_harvest(m, a);
    when 'plant' then return ranch.act_plant(m, a);
    when 'water' then return ranch.act_water(m, a);
    when 'fund' then return ranch.act_fund(m, a);
    when 'unpack' then return ranch.act_unpack(m, a);
    when 'decorate' then return ranch.act_decorate(m, a);
    when 'mark' then return ranch.act_mark(m, a);
    when 'unmark' then return ranch.act_unmark(m, a);
    when 'cast' then return ranch.act_cast(m, a);
    when 'drop' then return ranch.act_drop(m, a);
    when 'land' then return ranch.act_land(m, a);
    else perform ranch.no('bad_request');
  end case;
  return null;
end $$;

create function ranch.pond_now(m ranch.members) returns jsonb language sql stable set search_path = '' as $$
  select pg_catalog.jsonb_build_object(
    'motif', (select ranch.ms(motif) from ranch.worlds where id = m.world_id),
    'marks', (select coalesce(pg_catalog.jsonb_object_agg(seat, pg_catalog.jsonb_build_object('id', id, 'spot', spot)), '{}'::jsonb) from ranch.markers where world_id = m.world_id),
    'cast', (select pg_catalog.jsonb_build_object('id', id, 'species', species, 'helper', helper, 'size', size, 'rod', rod, 'at', at) from ranch.casts where world_id = m.world_id and seat = m.seat),
    'guide', (select coalesce(pg_catalog.jsonb_object_agg(d.species, pg_catalog.jsonb_build_object('by', d.by_seat, 'spot', d.spotted_by, 't', ranch.ms(d.t), 'n', c.n, 'big', c.big)), '{}'::jsonb)
      from ranch.discoveries d join lateral (select count(*)::int n, max(size) big from ranch.catches x where x.world_id = d.world_id and x.species = d.species) c on true where d.world_id = m.world_id)) $$;
create or replace function ranch.picture(m ranch.members) returns jsonb language plpgsql stable set search_path = '' as $$
declare w ranch.worlds; o ranch.members;
begin
  select * into strict w from ranch.worlds where id = m.world_id;
  select * into o from ranch.members where world_id = m.world_id and seat <> m.seat;
  return pg_catalog.jsonb_build_object('schema', w.schema, 'rev', w.rev, 'now', ranch.ms(pg_catalog.clock_timestamp()), 'key', w.key, 'open', w.open_beds, 'order', pg_catalog.to_jsonb(ranch.bed_order()),
    'me', pg_catalog.jsonb_build_object('seat', m.seat, 'name', m.name, 'look', m.look, 'seen', m.seen, 'gen', m.gen),
    'other', pg_catalog.jsonb_build_object('seat', o.seat, 'name', o.name, 'look', o.look, 'gen', o.gen),
    'beds', ranch.beds_now(w.id), 'basket', ranch.basket_now(w.id), 'ball', ranch.ball_now(w.id), 'events', ranch.events_now(w.id)) || ranch.spot_now(w.id) || ranch.pond_now(m);
end $$;

-- somebody going, or coming in on another phone: what they'd pointed out goes with them
create or replace function ranch.do_leave(w uuid, s uuid) returns void language plpgsql security definer set search_path = '' as $$
declare m ranch.members := ranch.my_turn(w, s);
begin
  update ranch.members set session = null where user_id = m.user_id;
  delete from ranch.markers where world_id = w and seat = m.seat;
  if found then perform ranch.tell(w, (select key from ranch.worlds where id = w), pg_catalog.jsonb_build_object('kind', 'rev', 'rev', ranch.bump(w))); end if;
end $$;
create or replace function ranch.do_join(client int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare m ranch.members; w ranch.worlds; was uuid;
begin
  if auth.uid() is null then perform ranch.no('signed_out'); end if;
  select * into m from ranch.members where user_id = auth.uid();
  if not found then perform ranch.no('stranger'); end if;
  select * into w from ranch.worlds where id = m.world_id for update;
  if client is null or client < w.need then perform ranch.no('update'); end if;
  was := w.key;
  update ranch.worlds set key = gen_random_uuid() where id = w.id returning * into w;
  update ranch.members x set session = gen_random_uuid(), gen = x.gen + 1, client = do_join.client, last_at = pg_catalog.clock_timestamp() where x.user_id = m.user_id returning * into m;
  delete from ranch.markers where world_id = w.id and seat = m.seat;
  if found then perform ranch.bump(w.id); end if;
  perform ranch.tell(w.id, was, '{"kind":"moved"}');
  return pg_catalog.jsonb_build_object('world', w.id, 'seat', m.seat, 'session', m.session, 'gen', m.gen, 'key', w.key, 'snapshot', ranch.picture(m));
end $$;
revoke all on all functions in schema ranch from public, anon;
