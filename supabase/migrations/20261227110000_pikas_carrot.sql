-- Our Ranch, 11: Pika's carrot. One of them hides it, and she helps the other one find it.
--
-- There's one squeaky carrot. It's with Pika, or it's hidden: where, and by whom, is the ranch's to
-- say, so two people hiding it at once is one hiding and finding it twice is one find. It only ever
-- goes where the ball can (ranch.patches), so it's never behind a fence. With nobody else about,
-- Pika hides it herself and the ranch picks where. How she leads the way is each phone's own to
-- show, from where it is and nothing else. It stays hidden as long as it likes: nothing runs out.

create table ranch.carrot (
  world_id uuid primary key references ranch.worlds on delete cascade,
  id uuid,                                                                   -- this hiding of it. Null: Pika's got it
  at int[], by_who text check (by_who in ('her', 'alec', 'pika')),           -- where it is, or last was, and who put it there
  t timestamptz not null default pg_catalog.clock_timestamp(),               -- since when
  games int not null default 0,                                              -- how many times it's been found
  throws int not null default 0                                              -- and how many times Yuuki's ball's been thrown: what the two of them have got used to
);
alter table ranch.carrot enable row level security;
revoke all on ranch.carrot from public, anon, authenticated;
insert into ranch.carrot (world_id) select id from ranch.worlds;
create function ranch.carrot_for() returns trigger language plpgsql set search_path = '' as $$ begin insert into ranch.carrot (world_id) values (new.id); return null; end $$;
create trigger carrot_for after insert on ranch.worlds for each row execute function ranch.carrot_for();
create function ranch.thrown() returns trigger language plpgsql set search_path = '' as $$ begin update ranch.carrot set throws = throws + 1 where world_id = new.world_id; return null; end $$;
create trigger thrown after update on ranch.play_ball for each row
  when (new.throw->>'kind' = 'throw' and new.throw->>'id' is distinct from old.throw->>'id') execute function ranch.thrown();

-- at: where she's standing with it, or null for Pika to choose
create function ranch.act_hide(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare c ranch.carrot; me int[]; p ranch.patches; bed constant int[] := array[356, 226]; who text := m.seat; new_id uuid := pg_catalog.gen_random_uuid();
begin
  perform ranch.only(a, 'at');
  if not a ? 'at' then perform ranch.no('bad_request'); end if;
  select * into strict c from ranch.carrot where world_id = m.world_id for update;
  if pg_catalog.jsonb_typeof(a->'at') = 'null' then
    if c.id is not null then return pg_catalog.jsonb_build_object('ok', false, 'code', 'busy', 'by', c.by_who); end if;
    who := 'pika';
    select q.* into strict p from ranch.patches q where ranch.far(array[q.x, q.y], bed) between 130 and 340 and (c.at is null or ranch.far(array[q.x, q.y], c.at) > 90) order by pg_catalog.random() limit 1;
  else
    me := ranch.spot(a->'at');
    if me is null then perform ranch.no('bad_request'); end if;
    if c.id is not null then return pg_catalog.jsonb_build_object('ok', false, 'code', 'busy', 'by', c.by_who); end if;
    select q.* into strict p from ranch.patches q order by ranch.far(array[q.x, q.y], me), q.i limit 1;
    if ranch.far(array[p.x, p.y], me) > 24 then return '{"ok": false, "code": "not_here"}'; end if;
    if ranch.far(array[p.x, p.y], bed) < 90 then return '{"ok": false, "code": "near"}'; end if;
  end if;
  update ranch.carrot set id = new_id, at = array[p.x, p.y], by_who = who, t = pg_catalog.clock_timestamp() where world_id = m.world_id;
  delete from ranch.events e where e.world_id = m.world_id and e.kind in ('hide', 'find');                   -- (last time's news is old news)
  if who = 'pika' then perform ranch.bump(m.world_id); else perform ranch.note(m, 'hide', 'carrot', pg_catalog.jsonb_build_object('id', new_id)); end if;
  return pg_catalog.jsonb_build_object('ok', true, 'id', new_id, 'at', array[p.x, p.y], 'by', who);
end $$;

-- found: or, by whoever hid it, only picked up again
create function ranch.act_find(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare c ranch.carrot; me int[];
begin
  perform ranch.only(a, 'id', 'at');
  me := ranch.spot(a->'at');
  if me is null or coalesce(a->>'id', '') !~ '^[0-9a-f-]{36}$' then perform ranch.no('bad_request'); end if;
  select * into strict c from ranch.carrot where world_id = m.world_id for update;
  if c.id is null or c.id::text <> a->>'id' then return '{"ok": false, "code": "found"}'; end if;
  if ranch.far(me, c.at) > 40 then return '{"ok": false, "code": "cold"}'; end if;
  update ranch.carrot set id = null, t = pg_catalog.clock_timestamp(), games = c.games + (c.by_who <> m.seat)::int where world_id = m.world_id;
  delete from ranch.events e where e.world_id = m.world_id and e.kind = 'hide';
  if c.by_who in (m.seat, 'pika') then perform ranch.bump(m.world_id); else perform ranch.note(m, 'find', 'carrot', pg_catalog.jsonb_build_object('id', c.id)); end if;
  return pg_catalog.jsonb_build_object('ok', true, 'own', c.by_who = m.seat);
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
    else perform ranch.no('bad_request');
  end case;
  return null;
end $$;

create function ranch.pups_now(w uuid) returns jsonb language sql stable set search_path = '' as $$
  select pg_catalog.jsonb_build_object('pups', pg_catalog.jsonb_build_object(
    'carrot', (select pg_catalog.jsonb_build_object('id', c.id, 'at', c.at, 'by', c.by_who, 't', ranch.ms(c.t), 'games', c.games) from ranch.carrot c where c.world_id = w),
    'throws', (select c.throws from ranch.carrot c where c.world_id = w),
    'row', coalesce((select pg_catalog.jsonb_build_object('n', g.n, 't', ranch.ms(g.t)) from ranch.goes g where g.world_id = w), 'null'::jsonb))) $$;
create or replace function ranch.picture(m ranch.members) returns jsonb language plpgsql stable set search_path = '' as $$
declare w ranch.worlds; o ranch.members;
begin
  select * into strict w from ranch.worlds where id = m.world_id;
  select * into o from ranch.members where world_id = m.world_id and seat <> m.seat;
  return pg_catalog.jsonb_build_object('schema', w.schema, 'rev', w.rev, 'now', ranch.ms(pg_catalog.clock_timestamp()), 'key', w.key, 'open', w.open_beds, 'order', pg_catalog.to_jsonb(ranch.bed_order()),
    'me', pg_catalog.jsonb_build_object('seat', m.seat, 'name', m.name, 'look', m.look, 'seen', m.seen, 'gen', m.gen),
    'other', pg_catalog.jsonb_build_object('seat', o.seat, 'name', o.name, 'look', o.look, 'gen', o.gen),
    'beds', ranch.beds_now(w.id), 'basket', ranch.basket_now(w.id), 'ball', ranch.ball_now(w.id), 'events', ranch.events_now(w.id)) || ranch.spot_now(w.id) || ranch.pond_now(m) || ranch.rooms_now(w.id) || ranch.works_now(w.id) || ranch.post_now(m) || ranch.album_now(w.id) || ranch.pups_now(w.id);
end $$;
revoke all on all functions in schema ranch from public, anon;
