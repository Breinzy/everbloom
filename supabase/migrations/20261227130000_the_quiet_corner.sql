-- Our Ranch, 13: the quiet corner. A bit of ground by the woods, and who comes to it.
--
-- They choose what grows there, somewhere to hide, and what's put out to eat; each is liked by
-- one of two visitors, and whichever's liked by more of the three is who comes. What something
-- takes comes out of the basket once: after that it's theirs, to change back to for nothing.
-- One thing put out is one visit. Who it is, its coat and its way about it are settled here, so
-- it's the one animal on both phones. It waits till somebody's seen it, however long that is, and
-- goes a few minutes after. What's been seen is kept for good, with when each of them first saw it.

create table ranch.likes (what text primary key, slot text not null check (slot in ('plants', 'shelter', 'food')), who text not null check (who in ('rabbit', 'hedgehog')), cost jsonb not null);
insert into ranch.likes values ('clover', 'plants', 'rabbit', '{"radish": 2}'), ('ferns', 'plants', 'hedgehog', '{"radish": 2}'),
  ('thicket', 'shelter', 'rabbit', '{"carrot": 3}'), ('log', 'shelter', 'hedgehog', '{"carrot": 3}'), ('carrot', 'food', 'rabbit', '{"carrot": 1}'), ('strawberry', 'food', 'hedgehog', '{"strawberry": 1}');
create table ranch.looks (who text not null check (who in ('rabbit', 'hedgehog')), sort text not null check (sort in ('coat', 'trait')), what text not null, rare boolean not null default false, primary key (who, sort, what));
insert into ranch.looks values ('rabbit', 'coat', 'snowdrop', false), ('rabbit', 'coat', 'chestnut', false), ('rabbit', 'coat', 'dutch', true), ('rabbit', 'coat', 'speckled', true),
  ('hedgehog', 'coat', 'saltpepper', false), ('hedgehog', 'coat', 'cinnamon', false), ('hedgehog', 'coat', 'champagne', true), ('hedgehog', 'coat', 'pinto', true),
  ('rabbit', 'trait', 'bold', false), ('rabbit', 'trait', 'jumps', false), ('rabbit', 'trait', 'naps', false), ('hedgehog', 'trait', 'bold', false), ('hedgehog', 'trait', 'sneezes', false), ('hedgehog', 'trait', 'naps', false);
create table ranch.nooks (
  world_id uuid primary key references ranch.worlds on delete cascade,
  plants text references ranch.likes, pv int not null default 1, shelter text references ranch.likes, sv int not null default 1, food text references ranch.likes,
  visit uuid, who text, coat text, trait text, comes timestamptz, her timestamptz, alec timestamptz                                                   -- the visit: and when each of them saw it
);
create table ranch.nook_has (world_id uuid not null references ranch.worlds on delete cascade, what text not null references ranch.likes, seat text not null, t timestamptz not null, primary key (world_id, what));
create table ranch.sights (                                                  -- the guide: when each of them first saw one like it
  world_id uuid not null references ranch.worlds on delete cascade, who text not null, sort text not null, what text not null,
  her timestamptz, alec timestamptz, primary key (world_id, who, sort, what), foreign key (who, sort, what) references ranch.looks, check (her is not null or alec is not null)
);
do $$ declare t text; begin foreach t in array array['likes', 'looks', 'nooks', 'nook_has', 'sights'] loop
  execute format('alter table ranch.%I enable row level security', t); execute format('revoke all on ranch.%I from public, anon, authenticated', t); end loop; end $$;

-- no ball lands in the corner, or is chased straight through it
do $$
declare gone int[];
begin
  create temporary table shut (x0 int, y0 int, x1 int, y1 int) on commit drop;
  insert into shut values (284, 488, 350, 542);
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

-- out of the basket, all of it or none
create function ranch.spend(w uuid, cost jsonb) returns boolean language plpgsql set search_path = '' as $$
declare c record;
begin
  if exists (select 1 from pg_catalog.jsonb_each_text(cost) k where coalesce((select b.n from ranch.basket b where b.world_id = w and b.item = k.key), 0) < k.value::int) then return false; end if;
  for c in select * from pg_catalog.jsonb_each_text(cost) loop update ranch.basket set n = n - c.value::int where world_id = w and item = c.key; end loop;
  return true;
end $$;
-- who's on the way: whoever likes most of what's here. One that's not been seen yet is likelier, and a rarer one is when all three are to its taste
create function ranch.visitor(w uuid) returns void language plpgsql set search_path = '' as $$
declare n ranch.nooks; k text; suits boolean; c text; d text;
begin
  select * into n from ranch.nooks x where x.world_id = w;
  select l.who, count(*) = 3 into k, suits from ranch.likes l where l.what in (n.plants, n.shelter, n.food) group by l.who order by count(*) desc limit 1;
  select l.what into c from ranch.looks l left join ranch.sights s on s.world_id = w and s.who = l.who and s.sort = l.sort and s.what = l.what where l.who = k and l.sort = 'coat'
    order by pg_catalog.power(pg_catalog.random(), 1 / case when not l.rare then case when s.who is null then 4 else 2 end when not suits then .4 when s.who is null then 3 else 1.5 end) desc limit 1;
  select l.what into d from ranch.looks l left join ranch.sights s on s.world_id = w and s.who = l.who and s.sort = l.sort and s.what = l.what where l.who = k and l.sort = 'trait'
    order by pg_catalog.power(pg_catalog.random(), 1 / case when s.who is null then 2.0 else 1.0 end) desc limit 1;
  update ranch.nooks x set who = k, coat = c, trait = d where x.world_id = w;
end $$;
-- it's been seen, and it's had its few minutes since
create function ranch.nook_over(n ranch.nooks) returns boolean language sql volatile set search_path = '' as $$
  select n.visit is null or coalesce(least(n.her, n.alec) <= pg_catalog.clock_timestamp() - interval '240 seconds', false) $$;

create function ranch.act_nook(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare l ranch.likes; n ranch.nooks; ver int := ranch.whole(a->'v'); fresh boolean;
begin
  perform ranch.only(a, 'slot', 'choice', 'v');
  select * into l from ranch.likes x where x.what = a->>'choice' and x.slot = a->>'slot' and x.slot <> 'food';
  if not found or ver is null then perform ranch.no('bad_request'); end if;
  insert into ranch.nooks (world_id) values (m.world_id) on conflict do nothing;
  select * into n from ranch.nooks x where x.world_id = m.world_id for update;
  if (case l.slot when 'plants' then n.pv else n.sv end) <> ver then return '{"ok": false, "code": "changed"}'; end if;
  if (case l.slot when 'plants' then n.plants else n.shelter end) is not distinct from l.what then return '{"ok": true, "same": true}'; end if;
  fresh := not exists (select 1 from ranch.nook_has h where h.world_id = m.world_id and h.what = l.what);
  if fresh then
    if not ranch.spend(m.world_id, l.cost) then return '{"ok": false, "code": "short"}'; end if;
    insert into ranch.nook_has values (m.world_id, l.what, m.seat, pg_catalog.clock_timestamp());
  end if;
  if l.slot = 'plants' then update ranch.nooks x set plants = l.what, pv = x.pv + 1 where x.world_id = m.world_id; else update ranch.nooks x set shelter = l.what, sv = x.sv + 1 where x.world_id = m.world_id; end if;
  if n.comes > pg_catalog.clock_timestamp() then perform ranch.visitor(m.world_id); end if;                                    -- (whoever was on the way may think again)
  perform ranch.note(m, 'nook', l.what, pg_catalog.jsonb_build_object('fresh', fresh));
  return '{"ok": true}';
end $$;

create function ranch.act_feed(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare l ranch.likes; n ranch.nooks;
begin
  perform ranch.only(a, 'what');
  select * into l from ranch.likes x where x.what = a->>'what' and x.slot = 'food';
  if not found then perform ranch.no('bad_request'); end if;
  select * into n from ranch.nooks x where x.world_id = m.world_id for update;
  if n.plants is null or n.shelter is null then return '{"ok": false, "code": "not_yet"}'; end if;
  if not ranch.nook_over(n) then return '{"ok": false, "code": "have_it"}'; end if;
  if not ranch.spend(m.world_id, l.cost) then return '{"ok": false, "code": "short"}'; end if;
  update ranch.nooks x set food = l.what, visit = pg_catalog.gen_random_uuid(), her = null, alec = null,
    comes = pg_catalog.clock_timestamp() + case when exists (select 1 from ranch.sights s where s.world_id = m.world_id) then interval '1 second' * (60 + 120 * pg_catalog.random()) else interval '25 seconds' end where x.world_id = m.world_id;
  perform ranch.visitor(m.world_id);
  perform ranch.note(m, 'feed', l.what);
  return '{"ok": true}';
end $$;

-- seen, by whoever's phone it was on: once each
create function ranch.act_spot(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare n ranch.nooks; t timestamptz := pg_catalog.clock_timestamp(); first_ boolean; coat_ boolean; trait_ boolean;
begin
  perform ranch.only(a, 'id');
  if pg_catalog.jsonb_typeof(a->'id') is distinct from 'string' or a->>'id' !~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then perform ranch.no('bad_request'); end if;
  select * into n from ranch.nooks x where x.world_id = m.world_id for update;
  if n.visit is distinct from (a->>'id')::uuid or ranch.nook_over(n) then return '{"ok": false, "code": "gone"}'; end if;
  if n.comes > t then return '{"ok": false, "code": "early"}'; end if;
  if (case m.seat when 'her' then n.her else n.alec end) is not null then return '{"ok": true, "same": true}'; end if;
  first_ := n.her is null and n.alec is null;
  coat_ := not exists (select 1 from ranch.sights s where s.world_id = m.world_id and s.who = n.who and s.sort = 'coat' and s.what = n.coat);
  trait_ := not exists (select 1 from ranch.sights s where s.world_id = m.world_id and s.who = n.who and s.sort = 'trait' and s.what = n.trait);
  update ranch.nooks x set her = case m.seat when 'her' then t else x.her end, alec = case m.seat when 'alec' then t else x.alec end where x.world_id = m.world_id;
  insert into ranch.sights as s select m.world_id, n.who, k.sort, k.what, case m.seat when 'her' then t end, case m.seat when 'alec' then t end from (values ('coat', n.coat), ('trait', n.trait)) k(sort, what)
    on conflict (world_id, who, sort, what) do update set her = coalesce(s.her, excluded.her), alec = coalesce(s.alec, excluded.alec);
  if first_ then perform ranch.note(m, 'spot', n.who, pg_catalog.jsonb_build_object('coat', n.coat, 'trait', n.trait, 'fresh', coat_)); else perform ranch.bump(m.world_id); end if;
  return pg_catalog.jsonb_build_object('ok', true, 'coat', coat_, 'trait', trait_);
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
    when 'hide' then return ranch.act_hide(m, a);
    when 'find' then return ranch.act_find(m, a);
    when 'pat' then return ranch.act_pat(m, a);
    when 'nook' then return ranch.act_nook(m, a);
    when 'feed' then return ranch.act_feed(m, a);
    when 'spot' then return ranch.act_spot(m, a);
    else perform ranch.no('bad_request');
  end case;
  return null;
end $$;

create function ranch.nook_now(w uuid) returns jsonb language sql stable set search_path = '' as $$
  select pg_catalog.jsonb_build_object(
    'nook', coalesce((select pg_catalog.jsonb_build_object('plants', n.plants, 'pv', n.pv, 'shelter', n.shelter, 'sv', n.sv, 'food', n.food,
      'visit', case when n.visit is not null then pg_catalog.jsonb_build_object('id', n.visit, 'who', n.who, 'coat', n.coat, 'trait', n.trait, 'comes', ranch.ms(n.comes), 'her', ranch.ms(n.her), 'alec', ranch.ms(n.alec)) end) from ranch.nooks n where n.world_id = w),
      '{"plants": null, "pv": 1, "shelter": null, "sv": 1, "food": null, "visit": null}'::jsonb) || pg_catalog.jsonb_build_object('has', (select coalesce(pg_catalog.jsonb_agg(h.what order by h.t, h.what), '[]'::jsonb) from ranch.nook_has h where h.world_id = w)),
    'sights', (select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('who', s.who, 'sort', s.sort, 'what', s.what, 'her', ranch.ms(s.her), 'alec', ranch.ms(s.alec)) order by least(s.her, s.alec), s.sort, s.what), '[]'::jsonb) from ranch.sights s where s.world_id = w)) $$;
create or replace function ranch.picture(m ranch.members) returns jsonb language plpgsql stable set search_path = '' as $$
declare w ranch.worlds; o ranch.members;
begin
  select * into strict w from ranch.worlds where id = m.world_id;
  select * into o from ranch.members where world_id = m.world_id and seat <> m.seat;
  return pg_catalog.jsonb_build_object('schema', w.schema, 'rev', w.rev, 'now', ranch.ms(pg_catalog.clock_timestamp()), 'key', w.key, 'open', w.open_beds, 'order', pg_catalog.to_jsonb(ranch.bed_order()),
    'me', pg_catalog.jsonb_build_object('seat', m.seat, 'name', m.name, 'look', m.look, 'seen', m.seen, 'gen', m.gen),
    'other', pg_catalog.jsonb_build_object('seat', o.seat, 'name', o.name, 'look', o.look, 'gen', o.gen),
    'beds', ranch.beds_now(w.id), 'basket', ranch.basket_now(w.id), 'ball', ranch.ball_now(w.id), 'events', ranch.events_now(w.id)) || ranch.spot_now(w.id) || ranch.pond_now(m) || ranch.rooms_now(w.id) || ranch.works_now(w.id) || ranch.post_now(m) || ranch.album_now(w.id) || ranch.pups_now(w.id) || ranch.habits_now(m) || ranch.nook_now(w.id);
end $$;
revoke all on all functions in schema ranch from public, anon;
