-- Our Ranch, 10: the album. Pictures of things that really happened, for the farmhouse wall.
--
-- What there is to choose from is worked out from what the ranch already knows: the first of each
-- fish and the biggest, what's been built, a long game of fetch, a very long throw. A phone asks
-- for one by name and can't make one up. Once it's framed, what it's of is copied, so a bigger carp
-- next week doesn't change the picture on the wall. A picture's a piece of furniture like any
-- other: hung, moved and put away with the rest (…_the_farmhouse.sql). They're drawn by the game,
-- and nobody's own photos come into it.

insert into ranch.kinds (kind, k, w, h, d, foot, cost) values ('picture', 'wall', 32, 26, 4, '[[-14,14]]', null);
create table ranch.frames (frame text primary key);
insert into ranch.frames values ('oak'), ('cream'), ('rose'), ('moss');
create table ranch.keeps (
  world_id uuid not null, n int not null,
  what text not null, t timestamptz not null, data jsonb not null,             -- which moment, when it was, and who and what was in it
  frame text not null references ranch.frames, by_seat text not null, kept timestamptz not null,
  primary key (world_id, n), foreign key (world_id, n) references ranch.pieces on delete cascade, unique (world_id, what, t)
);
-- what isn't written down anywhere else: the longest go at fetch, the longest throw, and when the fishing spot went up
create table ranch.records (
  world_id uuid not null references ranch.worlds on delete cascade, what text not null check (what in ('row', 'far', 'spot')),
  n int not null, t timestamptz not null, data jsonb not null, primary key (world_id, what)
);
create table ranch.goes (world_id uuid primary key references ranch.worlds on delete cascade, n int not null, her int not null, alec int not null, t timestamptz not null);
do $$ declare t text; begin foreach t in array array['frames', 'keeps', 'records', 'goes'] loop
  execute format('alter table ranch.%I enable row level security', t); execute format('revoke all on ranch.%I from public, anon, authenticated', t); end loop; end $$;

create function ranch.fetched() returns trigger language plpgsql set search_path = '' as $$
declare s text := new.throw->>'from'; g ranch.goes; d int; now_ timestamptz := pg_catalog.clock_timestamp(); on_ boolean;
begin
  select * into g from ranch.goes x where x.world_id = new.world_id for update;
  on_ := g.t is not null and g.t > now_ - interval '3 minutes';
  g := row(new.world_id, case when on_ then g.n else 0 end + 1, case when on_ then g.her else 0 end + (s = 'her')::int, case when on_ then g.alec else 0 end + (s = 'alec')::int, now_);
  insert into ranch.goes as x select g.* on conflict (world_id) do update set n = excluded.n, her = excluded.her, alec = excluded.alec, t = excluded.t;
  if g.n >= 5 then
    insert into ranch.records as r values (new.world_id, 'row', g.n, now_, pg_catalog.jsonb_build_object('n', g.n, 'her', g.her, 'alec', g.alec, 'at', new.throw->'back'))
      on conflict (world_id, what) do update set n = excluded.n, t = excluded.t, data = excluded.data where r.n < excluded.n;
  end if;
  d := pg_catalog.round(ranch.far(ranch.spot(new.throw->'hand'), ranch.spot(new.throw->'land')));
  if d >= 100 then
    insert into ranch.records as r values (new.world_id, 'far', d, now_, pg_catalog.jsonb_build_object('n', d, 'from', s, 'to', new.throw->>'to', 'at', new.throw->'land'))
      on conflict (world_id, what) do update set n = excluded.n, t = excluded.t, data = excluded.data where r.n < excluded.n;
  end if;
  return null;
end $$;
create trigger fetched after update on ranch.play_ball for each row
  when (new.throw->>'kind' = 'throw' and new.throw->>'id' is distinct from old.throw->>'id') execute function ranch.fetched();
create function ranch.opened_spot() returns trigger language plpgsql set search_path = '' as $$ begin
  insert into ranch.records values (new.world_id, 'spot', 1, pg_catalog.clock_timestamp(), pg_catalog.jsonb_build_object('her', 'her' in (new.paid_by, new.built_by), 'alec', 'alec' in (new.paid_by, new.built_by))) on conflict do nothing;
  return null;
end $$;
create trigger opened_spot after update on ranch.projects for each row when (new.state = 'built' and old.state <> 'built') execute function ranch.opened_spot();
insert into ranch.records select p.world_id, 'spot', 1, e.t, pg_catalog.jsonb_build_object('her', 'her' in (p.paid_by, p.built_by), 'alec', 'alec' in (p.paid_by, p.built_by))
  from ranch.projects p join ranch.events e on e.world_id = p.world_id and e.kind = 'build' and e.subject = 'spot' where p.state = 'built' on conflict do nothing;

create function ranch.moments(w uuid) returns table (what text, t timestamptz, data jsonb) language sql stable set search_path = '' as $$
  select case c.a when 1 then 'first:' else 'big:' end || c.species, c.t, pg_catalog.jsonb_build_object('species', c.species, 'size', c.size, 'seat', c.seat, 'helper', c.helper) from
    (select x.*, pg_catalog.row_number() over (partition by x.species order by x.t, x.cast_id) a, pg_catalog.row_number() over (partition by x.species order by x.size desc, x.t, x.cast_id) b from ranch.catches x where x.world_id = w) c
    where c.a = 1 or c.b = 1
  union all select case r.what when 'spot' then 'built:spot' else r.what end, r.t, r.data from ranch.records r where r.world_id = w
  union all select 'built:' || k.what, k.done, (select pg_catalog.jsonb_build_object('her', pg_catalog.sum(l.her) > 0, 'alec', pg_catalog.sum(l.alec) > 0) from ranch.works l where l.world_id = w and l.what = k.what)
    from ranch.works k where k.world_id = w and k.part = 3 and k.done is not null $$;

-- into a frame. 'room' is the farmhouse as it stands, round whatever was put down last; the rest are moments
create function ranch.act_keep(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare k text := a->>'what'; f text := a->>'frame'; x record; had int; id int; p ranch.pieces;
begin
  perform ranch.only(a, 'what', 'frame');
  if pg_catalog.jsonb_typeof(a->'what') is distinct from 'string' or pg_catalog.jsonb_typeof(a->'frame') is distinct from 'string' or not exists (select 1 from ranch.frames z where z.frame = f) then perform ranch.no('bad_request'); end if;
  if k = 'room' then
    if (select count(*) from ranch.pieces z where z.world_id = m.world_id and z.room = 'cabin' and z.kind <> 'picture') < 3 then return '{"ok": false, "code": "bare"}'; end if;
    select * into p from ranch.pieces z where z.world_id = m.world_id and z.room = 'cabin' and z.kind <> 'picture' order by z.t desc, z.n desc limit 1;
    select 'room'::text as what, pg_catalog.clock_timestamp() as t, pg_catalog.jsonb_build_object('at', array[p.x, p.y], 'pieces',
      (select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('n', z.n, 'kind', z.kind, 'x', z.x, 'y', z.y, 'f', z.f, 'm', z.m) order by z.n) from ranch.pieces z
        where z.world_id = m.world_id and z.room = 'cabin' and z.kind <> 'picture' and pg_catalog.abs(z.x - p.x) < 140 and pg_catalog.abs(z.y - p.y) < 130)) as data into x;
    select z.n into had from ranch.keeps z where z.world_id = m.world_id and z.what = 'room' and z.data = x.data;
  else
    select * into x from ranch.moments(m.world_id) z where z.what = k;
    if not found then return '{"ok": false, "code": "gone"}'; end if;
    select z.n into had from ranch.keeps z where z.world_id = m.world_id and z.what = k and z.t = x.t;
  end if;
  if had is not null then return pg_catalog.jsonb_build_object('ok', false, 'code', 'already', 'n', had); end if;
  if (select count(*) from ranch.keeps z where z.world_id = m.world_id) >= 12 then return '{"ok": false, "code": "enough"}'; end if;
  id := ranch.more(m, 'picture');
  insert into ranch.keeps values (m.world_id, id, x.what, x.t, x.data, f, m.seat, pg_catalog.clock_timestamp());
  perform ranch.note(m, 'keep', x.what, pg_catalog.jsonb_build_object('n', id));
  return pg_catalog.jsonb_build_object('ok', true, 'n', id);
end $$;
-- one of the pictures, as whoever's asking last saw it
create function ranch.framed(m ranch.members, a jsonb) returns ranch.pieces language plpgsql set search_path = '' as $$
declare p ranch.pieces; k int := ranch.whole(a->'n');
begin
  perform ranch.whole(a->'v');
  select * into p from ranch.pieces x where x.world_id = m.world_id and x.n = k for update;
  if found and p.kind <> 'picture' then perform ranch.no('bad_request'); end if;
  return p;
end $$;
create function ranch.act_reframe(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare p ranch.pieces;
begin
  perform ranch.only(a, 'n', 'v', 'frame');
  if pg_catalog.jsonb_typeof(a->'frame') is distinct from 'string' or not exists (select 1 from ranch.frames z where z.frame = a->>'frame') then perform ranch.no('bad_request'); end if;
  p := ranch.framed(m, a);
  if p.n is null then return '{"ok": false, "code": "gone"}'; end if;
  if p.v <> ranch.whole(a->'v') then return pg_catalog.jsonb_build_object('ok', false, 'code', 'moved', 'by', p.by_seat); end if;
  if exists (select 1 from ranch.keeps x where x.world_id = m.world_id and x.n = p.n and x.frame = a->>'frame') then return '{"ok": true, "same": true}'; end if;
  update ranch.keeps x set frame = a->>'frame' where x.world_id = m.world_id and x.n = p.n;
  update ranch.pieces x set v = p.v + 1, by_seat = m.seat where x.world_id = m.world_id and x.n = p.n;
  perform ranch.bump(m.world_id);
  return '{"ok": true}';
end $$;
-- and out of it again: the moment's still there to be framed another time
create function ranch.act_unkeep(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare p ranch.pieces;
begin
  perform ranch.only(a, 'n', 'v');
  p := ranch.framed(m, a);
  if p.n is null then return '{"ok": false, "code": "gone"}'; end if;
  if p.v <> ranch.whole(a->'v') then return pg_catalog.jsonb_build_object('ok', false, 'code', 'moved', 'by', p.by_seat); end if;
  delete from ranch.pieces x where x.world_id = m.world_id and x.n = p.n;
  delete from ranch.events e where e.world_id = m.world_id and e.kind = 'keep' and e.data->'n' = pg_catalog.to_jsonb(p.n);
  perform ranch.bump(m.world_id);
  return '{"ok": true}';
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
    when 'unbox' then return ranch.act_unbox(m, a);
    when 'place' then return ranch.act_place(m, a);
    when 'stow' then return ranch.act_stow(m, a);
    when 'swap' then return ranch.act_swap(m, a);
    when 'bring' then return ranch.act_bring(m, a);
    when 'knock' then return ranch.act_knock(m, a);
    when 'tank' then return ranch.act_tank(m, a);
    when 'post' then return ranch.act_post(m, a);
    when 'unpost' then return ranch.act_unpost(m, a);
    when 'open' then return ranch.act_open(m, a);
    when 'heart' then return ranch.act_heart(m, a);
    when 'keep' then return ranch.act_keep(m, a);
    when 'reframe' then return ranch.act_reframe(m, a);
    when 'unkeep' then return ranch.act_unkeep(m, a);
    else perform ranch.no('bad_request');
  end case;
  return null;
end $$;

create function ranch.album_now(w uuid) returns jsonb language sql stable set search_path = '' as $$
  select pg_catalog.jsonb_build_object('album', pg_catalog.jsonb_build_object(
    'moments', (select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('what', x.what, 't', ranch.ms(x.t), 'data', x.data) order by x.t desc, x.what), '[]'::jsonb) from ranch.moments(w) x),
    'keeps', (select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('n', x.n, 'what', x.what, 't', ranch.ms(x.t), 'data', x.data, 'frame', x.frame, 'by', x.by_seat, 'kept', ranch.ms(x.kept)) order by x.kept desc, x.n desc), '[]'::jsonb) from ranch.keeps x where x.world_id = w))) $$;
create or replace function ranch.picture(m ranch.members) returns jsonb language plpgsql stable set search_path = '' as $$
declare w ranch.worlds; o ranch.members;
begin
  select * into strict w from ranch.worlds where id = m.world_id;
  select * into o from ranch.members where world_id = m.world_id and seat <> m.seat;
  return pg_catalog.jsonb_build_object('schema', w.schema, 'rev', w.rev, 'now', ranch.ms(pg_catalog.clock_timestamp()), 'key', w.key, 'open', w.open_beds, 'order', pg_catalog.to_jsonb(ranch.bed_order()),
    'me', pg_catalog.jsonb_build_object('seat', m.seat, 'name', m.name, 'look', m.look, 'seen', m.seen, 'gen', m.gen),
    'other', pg_catalog.jsonb_build_object('seat', o.seat, 'name', o.name, 'look', o.look, 'gen', o.gen),
    'beds', ranch.beds_now(w.id), 'basket', ranch.basket_now(w.id), 'ball', ranch.ball_now(w.id), 'events', ranch.events_now(w.id)) || ranch.spot_now(w.id) || ranch.pond_now(m) || ranch.rooms_now(w.id) || ranch.works_now(w.id) || ranch.post_now(m) || ranch.album_now(w.id);
end $$;
revoke all on all functions in schema ranch from public, anon;
