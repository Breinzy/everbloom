-- Our Ranch, 8: the workshop. A greenhouse, and an aquarium: both can be made, in either order.
--
-- Each is three parts, one after another. A part's brought once, by whoever has a mind to, out
-- of the basket they share. Then it's put up, in four knocks, from either of them or both at
-- once. Who brought it and who knocked is kept, for the book. What a part costs is written here
-- and nowhere a phone can say otherwise (game/coop/plans.js shows the same numbers).

create table ranch.recipes (what text not null, part int not null check (part between 1 and 3), cost jsonb not null, primary key (what, part));
insert into ranch.recipes values
  ('greenhouse', 1, '{"carrot": 4}'), ('greenhouse', 2, '{"radish": 4}'), ('greenhouse', 3, '{"strawberry": 3}'),
  ('aquarium', 1, '{"carrot": 3}'), ('aquarium', 2, '{"radish": 3}'), ('aquarium', 3, '{"strawberry": 2}');
create table ranch.works (
  world_id uuid not null references ranch.worlds on delete cascade,
  what text not null, part int not null,
  brought_by text not null check (brought_by in ('her', 'alec')),
  her int not null default 0 check (her >= 0), alec int not null default 0 check (alec >= 0),   -- whose knocks
  done timestamptz,
  primary key (world_id, what, part),
  foreign key (what, part) references ranch.recipes
);
-- what's in the aquarium: five places for fish they've met, and four things that are in it or not
create table ranch.tank (
  world_id uuid not null references ranch.worlds on delete cascade,
  slot text not null check (slot in ('fish1', 'fish2', 'fish3', 'fish4', 'fish5', 'kelp', 'castle', 'chest', 'shell')),
  choice text not null, v int not null default 1, by_seat text,
  primary key (world_id, slot)
);
alter table ranch.recipes enable row level security;
alter table ranch.works enable row level security;
alter table ranch.tank enable row level security;
revoke all on ranch.recipes, ranch.works, ranch.tank from public, anon, authenticated;

-- in the farmhouse, the bit of floor in front of the aquarium is kept clear. (The phones had that already: game/coop/rooms.js)
update ranch.rooms set keep = '[[80,361,114,396],[88,356,118,374],[46,116,54,124],[77,94,85,102],[107,96,115,104],[161,100,169,108],[23,142,31,150],[111,96,119,104],[104,96,112,104],[52,96,60,104],[26,265,34,273],[70,265,78,273],[101,263,109,271],[128,267,136,275],[59,323,67,331],[82,358,90,366],[167,330,175,338]]',
  reach = '[[50,120],[81,98],[111,100],[165,104],[27,146],[115,100],[108,100],[56,100],[30,269],[74,269],[105,267],[132,271],[63,327],[86,362],[171,334],[97,367]]' where room = 'cabin';

-- the greenhouse's beds are numbers 16 to 19, and there's what will only grow in there
alter table ranch.beds drop constraint beds_bed_check;
alter table ranch.beds add constraint beds_bed_check check (bed between 0 and 19);
alter table ranch.crops add column warm boolean not null default false;
update ranch.crops set warm = true where crop in ('lavender', 'sunflower', 'pumpkin');

-- no ball lands where the greenhouse goes, or on the workbench, or is chased straight through
-- them; and a place with nowhere left to throw to is no place to leave one (as game/coop/fake.js has it)
do $$
declare gone int[];
begin
  create temporary table shut (x0 int, y0 int, x1 int, y1 int) on commit drop;
  insert into shut values (376, 292, 470, 362), (424, 172, 472, 204);
  delete from ranch.patches p using shut s where p.x between s.x0 and s.x1 and p.y between s.y0 and s.y1;
  update ranch.patches p set lands = array(
    select l.e from pg_catalog.unnest(p.lands) with ordinality l(e, o) join ranch.patches q on q.i = l.e
    where not exists (select 1 from shut s, pg_catalog.generate_series(1, 19) k where p.x + (q.x - p.x) * k / 20.0 between s.x0 and s.x1 and p.y + (q.y - p.y) * k / 20.0 between s.y0 and s.y1) order by l.o);
  loop
    select pg_catalog.array_agg(i) into gone from ranch.patches where pg_catalog.cardinality(lands) < 2;
    exit when gone is null;
    delete from ranch.patches where i = any(gone);
    update ranch.patches p set lands = array(select l.e from pg_catalog.unnest(p.lands) with ordinality l(e, o) where not l.e = any(gone) order by l.o) where p.lands && gone;
  end loop;
end $$;

create function ranch.act_bring(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare r ranch.recipes; p int := ranch.whole(a->'part'); c record;
begin
  perform ranch.only(a, 'what', 'part');
  select * into r from ranch.recipes x where x.what = a->>'what' and x.part = p;
  if not found then perform ranch.no('bad_request'); end if;
  if exists (select 1 from ranch.works x where x.world_id = m.world_id and x.what = r.what and x.part = p) then return '{"ok": false, "code": "have_it"}'; end if;
  if p > 1 and not exists (select 1 from ranch.works x where x.world_id = m.world_id and x.what = r.what and x.part = p - 1 and x.done is not null) then return '{"ok": false, "code": "not_yet"}'; end if;
  if exists (select 1 from pg_catalog.jsonb_each_text(r.cost) k where coalesce((select b.n from ranch.basket b where b.world_id = m.world_id and b.item = k.key), 0) < k.value::int) then return '{"ok": false, "code": "short"}'; end if;
  for c in select * from pg_catalog.jsonb_each_text(r.cost) loop update ranch.basket set n = n - c.value::int where world_id = m.world_id and item = c.key; end loop;
  insert into ranch.works (world_id, what, part, brought_by) values (m.world_id, r.what, p, m.seat);
  perform ranch.note(m, 'bring', r.what, pg_catalog.jsonb_build_object('part', p));
  return '{"ok": true}';
end $$;
create function ranch.act_knock(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare w ranch.works; p int := ranch.whole(a->'part');
begin
  perform ranch.only(a, 'what', 'part');
  if not exists (select 1 from ranch.recipes x where x.what = a->>'what' and x.part = p) then perform ranch.no('bad_request'); end if;
  select * into w from ranch.works x where x.world_id = m.world_id and x.what = a->>'what' and x.part = p for update;
  if not found then return '{"ok": false, "code": "not_yet"}'; end if;
  if w.done is not null then return '{"ok": false, "code": "up"}'; end if;
  update ranch.works x set her = x.her + (m.seat = 'her')::int, alec = x.alec + (m.seat = 'alec')::int,
    done = case when x.her + x.alec + 1 >= 4 then pg_catalog.clock_timestamp() end where x.world_id = m.world_id and x.what = w.what and x.part = p returning * into w;
  if w.done is null then
    perform ranch.bump(m.world_id);
    return pg_catalog.jsonb_build_object('ok', true, 'left', 4 - w.her - w.alec);
  end if;
  if p = 3 and w.what = 'greenhouse' then
    insert into ranch.beds (world_id, bed) select m.world_id, b from pg_catalog.generate_series(16, 19) b;
    perform ranch.add(m.world_id, 'seed_lavender', 2);
    perform ranch.add(m.world_id, 'seed_sunflower', 2);
    perform ranch.add(m.world_id, 'seed_pumpkin', 1);
  end if;
  if p = 3 and w.what = 'aquarium' then                                       -- whoever they've met already is in there from the start, with a bit of weed
    insert into ranch.tank (world_id, slot, choice) select m.world_id, x, 'out' from pg_catalog.unnest(array['castle', 'chest', 'shell']) x;
    insert into ranch.tank (world_id, slot, choice) values (m.world_id, 'kelp', 'in');
    insert into ranch.tank (world_id, slot, choice)
      select m.world_id, 'fish' || n, coalesce((select g.species from (select d.species, pg_catalog.row_number() over (order by d.t, d.species) k from ranch.discoveries d where d.world_id = m.world_id) g where g.k = n), 'none')
      from pg_catalog.generate_series(1, 5) n;
  end if;
  perform ranch.note(m, 'raise', w.what, pg_catalog.jsonb_build_object('part', p, 'both', w.her > 0 and w.alec > 0, 'brought', w.brought_by));
  return pg_catalog.jsonb_build_object('ok', true, 'left', 0);
end $$;
create function ranch.act_tank(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare f ranch.tank; c text := a->>'choice'; was int;
begin
  perform ranch.only(a, 'slot', 'choice', 'v');
  if coalesce(a->>'slot', '') not in ('fish1', 'fish2', 'fish3', 'fish4', 'fish5', 'kelp', 'castle', 'chest', 'shell') or ranch.whole(a->'v') is null then perform ranch.no('bad_request'); end if;
  select * into f from ranch.tank x where x.world_id = m.world_id and x.slot = a->>'slot' for update;
  if not found then return '{"ok": false, "code": "not_yet"}'; end if;
  if c is null or not (case when f.slot like 'fish%' then c = 'none' or exists (select 1 from ranch.discoveries d where d.world_id = m.world_id and d.species = c) else c in ('in', 'out') end) then perform ranch.no('bad_request'); end if;
  if f.v <> ranch.whole(a->'v') then return pg_catalog.jsonb_build_object('ok', false, 'code', 'changed', 'now', f.choice, 'by', f.by_seat); end if;
  if f.choice = c then return '{"ok": true, "same": true}'; end if;
  update ranch.tank x set choice = c, v = f.v + 1, by_seat = m.seat where x.world_id = m.world_id and x.slot = f.slot;
  -- (a while spent doing it up is one thing to be told about)
  delete from ranch.events e where e.world_id = m.world_id and e.kind = 'tank' and e.seat = m.seat and e.t > pg_catalog.clock_timestamp() - interval '1 hour'
    and e.rev > (select o.seen from ranch.members o where o.world_id = m.world_id and o.seat <> m.seat) returning (e.data->>'n')::int into was;
  perform ranch.note(m, 'tank', case when c in ('in', 'out') then f.slot when c = 'none' then f.choice else c end, pg_catalog.jsonb_build_object('n', coalesce(was, 0) + 1, 'out', c in ('none', 'out')));
  return '{"ok": true}';
end $$;

-- lavender, sunflowers and pumpkins want the warm
create or replace function ranch.act_plant(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare b ranch.beds; c ranch.crops; w ranch.worlds; id text := gen_random_uuid()::text;
begin
  perform ranch.only(a, 'bedId', 'crop');
  select * into b from ranch.beds where world_id = m.world_id and bed = ranch.whole(a->'bedId') for update;
  if not found then perform ranch.no('bad_request'); end if;
  select * into c from ranch.crops where crop = a->>'crop';
  if not found then perform ranch.no('bad_request'); end if;
  select * into strict w from ranch.worlds x where x.id = m.world_id;
  if pg_catalog.array_position(ranch.bed_order(), b.bed) > w.open_beds then return '{"ok": false, "code": "closed"}'; end if;
  if c.warm and b.bed < 16 then return '{"ok": false, "code": "cold"}'; end if;
  if b.planting is not null then return '{"ok": false, "code": "taken_bed"}'; end if;
  update ranch.basket set n = n - 1 where world_id = m.world_id and item = 'seed_' || c.crop and n > 0;
  if not found then return '{"ok": false, "code": "no_seeds"}'; end if;
  update ranch.beds set v = v + 1, planting = id, crop = c.crop, left_s = c.grow, watered = null, by_seat = m.seat, wet_by = null where world_id = m.world_id and bed = b.bed;
  perform ranch.note(m, 'plant', c.crop, pg_catalog.jsonb_build_object('bed', b.bed));
  return pg_catalog.jsonb_build_object('ok', true, 'bed', b.bed, 'plantingId', id);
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
    else perform ranch.no('bad_request');
  end case;
  return null;
end $$;

create function ranch.works_now(w uuid) returns jsonb language sql stable set search_path = '' as $$
  select pg_catalog.jsonb_build_object(
    'works', (select coalesce(pg_catalog.jsonb_object_agg(x.what, x.l), '{}'::jsonb) from (select what, pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('by', brought_by, 'her', her, 'alec', alec, 'done', ranch.ms(done)) order by part) l from ranch.works where world_id = w group by what) x),
    'tank', (select coalesce(pg_catalog.jsonb_object_agg(slot, pg_catalog.jsonb_build_object('c', choice, 'v', v, 'by', by_seat)), '{}'::jsonb) from ranch.tank where world_id = w)) $$;
create or replace function ranch.picture(m ranch.members) returns jsonb language plpgsql stable set search_path = '' as $$
declare w ranch.worlds; o ranch.members;
begin
  select * into strict w from ranch.worlds where id = m.world_id;
  select * into o from ranch.members where world_id = m.world_id and seat <> m.seat;
  return pg_catalog.jsonb_build_object('schema', w.schema, 'rev', w.rev, 'now', ranch.ms(pg_catalog.clock_timestamp()), 'key', w.key, 'open', w.open_beds, 'order', pg_catalog.to_jsonb(ranch.bed_order()),
    'me', pg_catalog.jsonb_build_object('seat', m.seat, 'name', m.name, 'look', m.look, 'seen', m.seen, 'gen', m.gen),
    'other', pg_catalog.jsonb_build_object('seat', o.seat, 'name', o.name, 'look', o.look, 'gen', o.gen),
    'beds', ranch.beds_now(w.id), 'basket', ranch.basket_now(w.id), 'ball', ranch.ball_now(w.id), 'events', ranch.events_now(w.id)) || ranch.spot_now(w.id) || ranch.pond_now(m) || ranch.rooms_now(w.id) || ranch.works_now(w.id);
end $$;
revoke all on all functions in schema ranch from public, anon;
