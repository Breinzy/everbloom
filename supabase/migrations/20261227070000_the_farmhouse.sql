-- Our Ranch, 7: the farmhouse, and one lot of furniture between the two of you.
--
-- A piece of furniture is one row: in the tray, or in one place, and never both or twice. It has
-- a number that goes up whenever it's moved, and whoever moves it says which number they were
-- looking at, so if you both take hold of the same chair the first one's put it somewhere and the
-- second one's told. Where a thing may go is worked out here, from the room's own floor: nothing
-- on top of anything else, nothing in the doorway, and nothing that shuts a bit of the room off.
-- The numbers come from tools/coop/rooms.mjs, the same as the phones' (game/coop/rooms.js).

create table ranch.rooms (
  room text primary key, w int not null, h int not null, cell int not null, gw int not null, gh int not null,
  floor text not null,                                                       -- the walk grid, four cells to a letter: 1 where there's no standing
  door int[] not null, boxes jsonb not null, keep jsonb not null, reach jsonb not null, walls jsonb not null, tops jsonb not null
);
create table ranch.kinds (
  kind text primary key, k text not null check (k in ('stand', 'small', 'flat', 'mat', 'wall')),
  w int not null, h int not null, d int not null, foot jsonb not null,
  cost jsonb                                                                 -- what Felix swaps it for, from the basket. Null: he hasn't got one
);
create table ranch.packed (box int not null check (box between 1 and 3), kind text not null references ranch.kinds);
insert into ranch.rooms (room, w, h, cell, gw, gh, floor, door, boxes, keep, reach, walls, tops) values ('cabin', 195, 422, 3, 65, 141,
  'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffe001fffffffffffff00000000003ffff800000000001ffffc00000000000ffffe000000000007ffff000000000003ffff800000000001ffffc00000000000fc0000000000007ffe00000000000fffff000000000007fffffff800000003fffffffc00000001fe07fffe0000007e0003ffff0000003f0001f8000000001f8000fc000000000000007e000000000000003f000000000000001f800000000000000fc000000000000007e000000000000003f000000000000001f800000000000000fc000000000000007e000000000000003f000000000000001f800000000000000fc000000000000007e000000000000003f000000000000001ff80000000000000fffffffffffffe0fffffffffffffff07ffffffffffffff83ffffffffffffffc1ffffffffffffffe0fffffffffffffff07ffffffffffffff83ffffffffffffffc1ffffffffffffffe0fffffffffffffff07ffffffffffffff83ffffffffffffffc1ffffffffffffffe0fffffffffffffff07ffffffffffffff83ffffffffffffffc1ffffffffffffffe0fffffffffffffff07ffffffffffffff83ffffffffffffffc1ffffffffffffffe0ffffffffffff000003ffffffffffffc001ffffffffffffe000ffffffff801ff0007e000000000000003f000000000000001f800000000000000fc000000000000007e000000000000003f000000000000001f800000000000000fc000000000000007e000000000000003f000000000000001f800000000000000fc000000000000007e000000000000003f01f801f00000001f80fffff80000000fc07ffffc00000007e03ffffe00000003f000fff000000ffff8000000000007fffc000000000000007e000000000000003f000000000000001f800000000000000fc000000000000007e000000000000003f000000000000001f800000000000000fc000000000000007e000000000000003f00000000000c001f800000000000000fc000000000000007e000000000000003f000000000000001f80001f80000001ffc0000fc0000000fffffffffc1ffffffffffffffe0ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff',
  array[97, 365], '{"1":[7580,7581,7582,7583,7584,7585,7586,7587,7588,7645,7646,7647,7648,7649,7650,7651],"2":[7654,7655,7656,7657,7658,7717,7718,7719,7720,7721,7722,7723],"3":[7741,7742,7743,7744,7745,7746,7747,7806,7807,7808,7809,7810,7811,7812]}',
  '[[80,361,114,396],[88,356,118,374],[46,116,54,124],[77,94,85,102],[107,96,115,104],[161,100,169,108],[23,142,31,150],[111,96,119,104],[104,96,112,104],[52,96,60,104],[26,265,34,273],[70,265,78,273],[101,263,109,271],[128,267,136,275],[59,323,67,331],[82,358,90,366]]',
  '[[50,120],[81,98],[111,100],[165,104],[27,146],[115,100],[108,100],[56,100],[30,269],[74,269],[105,267],[132,271],[63,327],[86,362],[97,367]]',
  '[{"m":"back","x0":8,"x1":141,"y0":33,"y1":65},{"m":"chimney","x0":142,"x1":187,"y0":31,"y1":57},{"m":"kitchen","x0":8,"x1":149,"y0":198,"y1":231}]',
  '[{"m":"mantel","x0":144,"x1":187,"y0":55,"y1":55,"full":[[145,152],[173,182]]},{"m":"table","x0":48,"x1":79,"y0":299,"y1":304,"full":[]},{"m":"chest","x0":13,"x1":41,"y0":124,"y1":128,"full":[]},{"m":"counter","x0":16,"x1":45,"y0":240,"y1":243,"full":[]},{"m":"dresser","x0":93,"x1":117,"y0":208,"y1":208,"full":[]}]');
insert into ranch.kinds (kind, k, w, h, d, foot, cost) values
  ('chair', 'stand', 24, 26, 18, '[[-12,12]]', null),
  ('blanket', 'mat', 28, 11, 9, '[[-11,11]]', null),
  ('cushion', 'mat', 17, 7, 6, '[[-7,7]]', '{"radish":1,"strawberry":1}'),
  ('lamp', 'stand', 20, 48, 4, '[[-5,5]]', '{"carrot":3}'),
  ('monstera', 'stand', 34, 46, 5, '[[-6,6]]', '{"carrot":2}'),
  ('beanbag', 'stand', 32, 25, 8, '[[-13,13]]', '{"strawberry":3}'),
  ('cattree', 'stand', 34, 52, 8, '[[-15,15]]', '{"carrot":3,"radish":3}'),
  ('rug_heart', 'flat', 52, 45, 4, '[[-24,24]]', '{"strawberry":4}'),
  ('rug_cloud', 'flat', 48, 24, 4, '[[-22,22]]', '{"radish":4}'),
  ('fairy', 'wall', 58, 17, 4, '[[-27,27]]', '{"radish":3}'),
  ('bunting', 'wall', 58, 17, 4, '[[-27,27]]', '{"carrot":1,"radish":1}'),
  ('moon', 'wall', 24, 19, 4, '[[-10,10]]', '{"radish":2}'),
  ('fox', 'wall', 19, 22, 4, '[[-7.5,7.5]]', '{"carrot":2}'),
  ('mirror', 'wall', 25, 25, 4, '[[-10.5,10.5]]', '{"strawberry":2}'),
  ('shelf', 'wall', 34, 28, 4, '[[-15,15]]', '{"carrot":1,"strawberry":1}'),
  ('hanging', 'wall', 22, 40, 4, '[[-9,9]]', '{"radish":2}'),
  ('cactus', 'small', 13, 18, 4, '[[-4.5,4.5]]', '{"radish":1}'),
  ('books', 'small', 20, 17, 4, '[[-8,8]]', '{"carrot":1}'),
  ('candles', 'small', 18, 15, 4, '[[-7,7]]', '{"radish":1}'),
  ('vase', 'small', 17, 22, 4, '[[-6.5,6.5]]', '{"strawberry":1}'),
  ('teaset', 'small', 26, 15, 4, '[[-11,11]]', '{"carrot":2}');
insert into ranch.packed (box, kind) values (1, 'lamp'), (1, 'books'), (1, 'candles'), (2, 'blanket'), (2, 'teaset'), (2, 'vase'), (3, 'cushion'), (3, 'cushion'), (3, 'bunting');

create table ranch.pieces (
  world_id uuid not null references ranch.worlds on delete cascade,
  n int not null check (n > 0),
  kind text not null references ranch.kinds,
  v int not null default 1,
  room text references ranch.rooms,                                          -- null: in the tray
  x int, y int, f boolean not null default false,
  m text,                                                                    -- the wall it's hung on, or the table it's on
  by_seat text, t timestamptz not null default now(),
  primary key (world_id, n),
  check ((room is null) = (x is null) and (room is null) = (y is null)), check (room is not null or m is null)
);
create table ranch.boxes (
  world_id uuid not null references ranch.worlds on delete cascade,
  box int not null check (box between 1 and 3), by_seat text not null, t timestamptz not null default now(),
  primary key (world_id, box)
);
do $$ declare t text; begin foreach t in array array['rooms', 'kinds', 'packed', 'pieces', 'boxes'] loop
  execute format('alter table ranch.%I enable row level security', t); execute format('revoke all on ranch.%I from public, anon, authenticated', t); end loop; end $$;
-- the armchair was here already, by the fire
create function ranch.room_for() returns trigger language plpgsql set search_path = '' as $$ begin insert into ranch.pieces (world_id, n, kind, room, x, y) values (new.id, 1, 'chair', 'cabin', 132, 114); return new; end $$;
create trigger room_for after insert on ranch.worlds for each row execute function ranch.room_for();
insert into ranch.pieces (world_id, n, kind, room, x, y) select id, 1, 'chair', 'cabin', 132, 114 from ranch.worlds;

-- ---------------------------------------------------------------- where a thing may go (game/coop/fits.js has the same)
create function ranch.cells(r ranch.rooms, x0 float8, y0 float8, x1 float8, y1 float8) returns int[] language sql immutable set search_path = '' as $$
  select coalesce(pg_catalog.array_agg(gy * r.gw + gx + 1), '{}') from
    pg_catalog.generate_series(greatest(0, pg_catalog.floor(y0 / r.cell)::int), least(r.gh - 1, pg_catalog.floor((y1 - .01) / r.cell)::int)) gy,
    pg_catalog.generate_series(greatest(0, pg_catalog.floor(x0 / r.cell)::int), least(r.gw - 1, pg_catalog.floor((x1 - .01) / r.cell)::int)) gx $$;
-- the floor under a piece of this kind, stood at x, y. (Cells are counted from one, here)
create function ranch.feet(r ranch.rooms, d ranch.kinds, x int, y int) returns int[] language sql immutable set search_path = '' as $$
  select coalesce(pg_catalog.array_agg(c), '{}') from pg_catalog.jsonb_array_elements(d.foot) f, pg_catalog.unnest(ranch.cells(r, x + (f->>0)::float8, y - d.d, x + (f->>1)::float8, y)) c $$;
-- everywhere that can be walked to from the door, with these cells shut
create function ranch.walk(r ranch.rooms, shut boolean[]) returns boolean[] language plpgsql immutable set search_path = '' as $$
declare total int := r.gw * r.gh; seen boolean[] := pg_catalog.array_fill(false, array[total]); todo int[] := pg_catalog.array_fill(0, array[total]); top int := 0; i int; c int;
begin
  i := pg_catalog.floor(r.door[2]::float8 / r.cell)::int * r.gw + pg_catalog.floor(r.door[1]::float8 / r.cell)::int + 1;
  if not shut[i] then seen[i] := true; top := 1; todo[1] := i; end if;
  while top > 0 loop
    i := todo[top]; top := top - 1; c := (i - 1) % r.gw;
    if c > 0 and not seen[i - 1] and not shut[i - 1] then seen[i - 1] := true; top := top + 1; todo[top] := i - 1; end if;
    if c < r.gw - 1 and not seen[i + 1] and not shut[i + 1] then seen[i + 1] := true; top := top + 1; todo[top] := i + 1; end if;
    if i > r.gw and not seen[i - r.gw] and not shut[i - r.gw] then seen[i - r.gw] := true; top := top + 1; todo[top] := i - r.gw; end if;
    if i + r.gw <= total and not seen[i + r.gw] and not shut[i + r.gw] then seen[i + r.gw] := true; top := top + 1; todo[top] := i + r.gw; end if;
  end loop;
  return seen;
end $$;
-- null if it'll go there, or what's wrong: 'edge' (not a place for a thing like that), 'full' or 'walled'. skip: the piece itself, wherever it is now
create function ranch.fits(world uuid, what text, room_ text, px int, py int, m_ text, skip int) returns text language plpgsql stable set search_path = '' as $$
declare r ranch.rooms; d ranch.kinds; hw float8; q jsonb; lo float8; bits bit varying; shut boolean[]; bare boolean[]; mine int[]; i int; p record; before_ boolean[]; after_ boolean[]; own int := 0; lost int; n int; every_ int;
begin
  select * into strict r from ranch.rooms where room = room_;
  select * into strict d from ranch.kinds where kind = what;
  hw := d.w / 2.0;
  if d.k = 'wall' then
    select e into q from pg_catalog.jsonb_array_elements(r.walls) e where e->>'m' = m_;
    if not found or px - hw < (q->>'x0')::float8 or px + hw > (q->>'x1')::float8 or py < (q->>'y0')::int + d.h or py > greatest((q->>'y1')::int, (q->>'y0')::int + d.h) then return 'edge'; end if;
    return null;
  end if;
  if m_ is not null then
    if d.k <> 'small' then return 'edge'; end if;
    select e into q from pg_catalog.jsonb_array_elements(r.tops) e where e->>'m' = m_;
    if not found then return 'edge'; end if;
    lo := (q->>'x0')::float8 + hw - 3;
    if px < lo or px > greatest(lo, (q->>'x1')::float8 - hw + 3) or py < (q->>'y0')::int or py > (q->>'y1')::int then return 'edge'; end if;
    if exists (select 1 from pg_catalog.jsonb_array_elements(q->'full') e where px + hw - 2 > (e->>0)::float8 and px - hw + 2 < (e->>1)::float8)
      or exists (select 1 from ranch.pieces o join ranch.kinds k on k.kind = o.kind where o.world_id = world and o.room = room_ and o.m = m_ and o.n <> skip and px + hw - 2 > o.x - (k.w / 2.0 - 2) and px - hw + 2 < o.x + (k.w / 2.0 - 2)) then return 'full'; end if;
    return null;
  end if;
  if px - hw < 6 or px + hw > r.w - 6 or py - d.h < 0 or py > r.h - 4 then return 'edge'; end if;
  bits := ('x' || r.floor)::bit varying;
  select pg_catalog.array_agg(pg_catalog.get_bit(bits, c) = 1 order by c) into bare from pg_catalog.generate_series(0, r.gw * r.gh - 1) c;
  for i in select (e.value)::int + 1 from pg_catalog.jsonb_each(r.boxes) b, pg_catalog.jsonb_array_elements(b.value) e where not exists (select 1 from ranch.boxes o where o.world_id = world and o.box = b.key::int) loop bare[i] := true; end loop;
  if d.k = 'flat' then
    select count(*), count(*) filter (where not bare[c]) into every_, n from pg_catalog.unnest(ranch.cells(r, px - hw + 2, py - d.h + 2, px + hw - 2, py - 2)) c;
    return case when every_ > 0 and n::float8 / every_ > .62 then null else 'edge' end;
  end if;
  shut := bare; mine := ranch.feet(r, d, px, py);
  for p in select kin.k, ranch.feet(r, kin, o.x, o.y) c from ranch.pieces o join ranch.kinds kin on kin.kind = o.kind where o.world_id = world and o.room = room_ and o.n <> skip and (kin.k in ('stand', 'mat') or (kin.k = 'small' and o.m is null)) loop
    if p.c && mine then return 'full'; end if;
    if p.k <> 'mat' then foreach i in array p.c loop shut[i] := true; end loop; end if;
  end loop;
  foreach i in array mine loop if shut[i] then return 'full'; end if; end loop;
  if d.k = 'mat' then return null; end if;
  if exists (select 1 from pg_catalog.jsonb_array_elements(r.keep) e where ranch.cells(r, (e->>0)::float8, (e->>1)::float8, (e->>2)::float8, (e->>3)::float8) && mine) then return 'full'; end if;
  before_ := ranch.walk(r, shut);
  foreach i in array mine loop shut[i] := true; if before_[i] then own := own + 1; end if; end loop;
  after_ := ranch.walk(r, shut);
  select count(*) filter (where b and not a) into lost from unnest(before_, after_) t(b, a);
  if lost - own > 12 then return 'walled'; end if;
  for q in select e from pg_catalog.jsonb_array_elements(r.reach) e loop
    i := pg_catalog.floor((q->>1)::float8 / r.cell)::int * r.gw + pg_catalog.floor((q->>0)::float8 / r.cell)::int + 1;
    if before_[i] and not after_[i] then return 'walled'; end if;
  end loop;
  return null;
end $$;

-- ---------------------------------------------------------------- the taps
-- an evening of moving things round is one thing to be told about, not forty: what they've done since the other one last heard goes into one
create function ranch.tidied(m ranch.members, what text, how text) returns void language plpgsql set search_path = '' as $$
declare was int;
begin
  delete from ranch.events e where e.world_id = m.world_id and e.kind = 'room' and e.seat = m.seat and e.t > pg_catalog.clock_timestamp() - interval '1 hour'
    and e.rev > (select o.seen from ranch.members o where o.world_id = m.world_id and o.seat <> m.seat) returning (e.data->>'n')::int into was;
  perform ranch.note(m, 'room', what, pg_catalog.jsonb_build_object('n', coalesce(was, 0) + 1, 'how', how));
end $$;
create function ranch.more(m ranch.members, what text) returns int language sql set search_path = '' as $$
  insert into ranch.pieces (world_id, n, kind, by_seat) select m.world_id, coalesce(max(p.n), 0) + 1, what, m.seat from ranch.pieces p where p.world_id = m.world_id returning n $$;
create function ranch.act_unbox(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare b int := ranch.whole(a->'box'); got jsonb := '[]'; k text;
begin
  perform ranch.only(a, 'box');
  if b not between 1 and 3 then perform ranch.no('bad_request'); end if;
  insert into ranch.boxes (world_id, box, by_seat) values (m.world_id, b, m.seat) on conflict do nothing;
  if not found then return '{"ok": false, "code": "empty"}'; end if;
  for k in select kind from ranch.packed where box = b order by kind loop got := got || pg_catalog.jsonb_build_object('n', ranch.more(m, k), 'kind', k); end loop;
  perform ranch.note(m, 'unbox', 'box', pg_catalog.jsonb_build_object('box', b));
  return pg_catalog.jsonb_build_object('ok', true, 'got', got);
end $$;
create function ranch.act_place(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare p ranch.pieces; px int := ranch.whole(a->'x'); py int := ranch.whole(a->'y'); no text; w text := a->>'m';
begin
  perform ranch.only(a, 'n', 'v', 'room', 'x', 'y', 'f', 'm');
  if pg_catalog.jsonb_typeof(a->'f') is distinct from 'boolean' or pg_catalog.jsonb_typeof(coalesce(a->'m', 'null')) not in ('null', 'string') or not exists (select 1 from ranch.rooms where room = a->>'room') then perform ranch.no('bad_request'); end if;
  select * into p from ranch.pieces x where x.world_id = m.world_id and x.n = ranch.whole(a->'n') for update;
  if not found then perform ranch.no('bad_request'); end if;
  if p.v <> ranch.whole(a->'v') then return pg_catalog.jsonb_build_object('ok', false, 'code', 'moved', 'by', p.by_seat); end if;
  if p.room = a->>'room' and p.x = px and p.y = py and p.m is not distinct from w and p.f = (a->>'f')::boolean then return '{"ok": true, "same": true}'; end if;
  no := ranch.fits(m.world_id, p.kind, a->>'room', px, py, w, p.n);
  if no is not null then return pg_catalog.jsonb_build_object('ok', false, 'code', no); end if;
  update ranch.pieces x set v = p.v + 1, room = a->>'room', x = px, y = py, f = (a->>'f')::boolean, m = w, by_seat = m.seat, t = pg_catalog.clock_timestamp() where x.world_id = m.world_id and x.n = p.n;
  perform ranch.tidied(m, p.kind, case when p.room is null then 'out' else 'moved' end);
  return '{"ok": true}';
end $$;
create function ranch.act_stow(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare p ranch.pieces;
begin
  perform ranch.only(a, 'n', 'v');
  select * into p from ranch.pieces x where x.world_id = m.world_id and x.n = ranch.whole(a->'n') for update;
  if not found then perform ranch.no('bad_request'); end if;
  if p.v <> ranch.whole(a->'v') then return pg_catalog.jsonb_build_object('ok', false, 'code', 'moved', 'by', p.by_seat); end if;
  if p.room is null then return '{"ok": true, "same": true}'; end if;
  update ranch.pieces x set v = p.v + 1, room = null, x = null, y = null, f = false, m = null, by_seat = m.seat, t = pg_catalog.clock_timestamp() where x.world_id = m.world_id and x.n = p.n;
  perform ranch.tidied(m, p.kind, 'away');
  return '{"ok": true}';
end $$;
-- something new, for what the two of them have grown
create function ranch.act_swap(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare d ranch.kinds; c record; id int;
begin
  perform ranch.only(a, 'what');
  select * into d from ranch.kinds where kind = a->>'what' and cost is not null;
  if not found then perform ranch.no('bad_request'); end if;
  if (select count(*) from ranch.pieces where world_id = m.world_id) >= 60 or (select count(*) from ranch.pieces where world_id = m.world_id and kind = d.kind) >= 4 then return '{"ok": false, "code": "enough"}'; end if;
  if exists (select 1 from pg_catalog.jsonb_each_text(d.cost) k where coalesce((select n from ranch.basket b where b.world_id = m.world_id and b.item = k.key), 0) < k.value::int) then return '{"ok": false, "code": "short"}'; end if;
  for c in select * from pg_catalog.jsonb_each_text(d.cost) loop update ranch.basket set n = n - c.value::int where world_id = m.world_id and item = c.key; end loop;
  id := ranch.more(m, d.kind);
  perform ranch.note(m, 'swap', d.kind, pg_catalog.jsonb_build_object('n', id));
  return pg_catalog.jsonb_build_object('ok', true, 'n', id);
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
    else perform ranch.no('bad_request');
  end case;
  return null;
end $$;

create function ranch.rooms_now(w uuid) returns jsonb language sql stable set search_path = '' as $$
  select pg_catalog.jsonb_build_object(
    'pieces', (select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('n', n, 'kind', kind, 'v', v, 'room', room, 'x', x, 'y', y, 'f', f, 'm', m, 'by', by_seat, 't', ranch.ms(t)) order by n), '[]'::jsonb) from ranch.pieces where world_id = w),
    'boxes', (select coalesce(pg_catalog.jsonb_object_agg(box, by_seat), '{}'::jsonb) from ranch.boxes where world_id = w)) $$;
create or replace function ranch.picture(m ranch.members) returns jsonb language plpgsql stable set search_path = '' as $$
declare w ranch.worlds; o ranch.members;
begin
  select * into strict w from ranch.worlds where id = m.world_id;
  select * into o from ranch.members where world_id = m.world_id and seat <> m.seat;
  return pg_catalog.jsonb_build_object('schema', w.schema, 'rev', w.rev, 'now', ranch.ms(pg_catalog.clock_timestamp()), 'key', w.key, 'open', w.open_beds, 'order', pg_catalog.to_jsonb(ranch.bed_order()),
    'me', pg_catalog.jsonb_build_object('seat', m.seat, 'name', m.name, 'look', m.look, 'seen', m.seen, 'gen', m.gen),
    'other', pg_catalog.jsonb_build_object('seat', o.seat, 'name', o.name, 'look', o.look, 'gen', o.gen),
    'beds', ranch.beds_now(w.id), 'basket', ranch.basket_now(w.id), 'ball', ranch.ball_now(w.id), 'events', ranch.events_now(w.id)) || ranch.spot_now(w.id) || ranch.pond_now(m) || ranch.rooms_now(w.id);
end $$;
revoke all on all functions in schema ranch from public, anon;
