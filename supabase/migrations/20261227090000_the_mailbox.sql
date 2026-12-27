-- Our Ranch, 9: the mailbox by the steps. Something from one of them to the other: flowers, a
-- snack, or only a few words.
--
-- What it takes comes out of the basket they share when it's posted, once. From then on it's
-- a present and not supplies: it's never back in the basket, unless whoever sent it takes it
-- back before it's been opened. It's opened once, by the one it's for, and what it is and what
-- it says stay out of their picture of the ranch until then. A heart goes back, once.

create table ranch.gifts (what text primary key, cost jsonb not null);
insert into ranch.gifts values ('wild', '{}'), ('posy', '{"lavender": 1, "sunflower": 1}'), ('berries', '{"strawberry": 2}'), ('carrots', '{"carrot": 2}'), ('pumpkin', '{"pumpkin": 1}'), ('note', '{}');
create table ranch.mail (
  world_id uuid not null references ranch.worlds on delete cascade,
  id uuid not null default gen_random_uuid(),
  seat text not null check (seat in ('her', 'alec')),                         -- who it's from
  what text not null references ranch.gifts,
  words text not null default '' check (pg_catalog.char_length(words) <= 100),
  t timestamptz not null default pg_catalog.clock_timestamp(), opened timestamptz, heart timestamptz,
  primary key (world_id, id)
);
alter table ranch.gifts enable row level security;
alter table ranch.mail enable row level security;
revoke all on ranch.gifts, ranch.mail from public, anon, authenticated;

create function ranch.act_post(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare g ranch.gifts; c record; said text := a->>'words'; made uuid;
begin
  perform ranch.only(a, 'what', 'words');
  select * into g from ranch.gifts x where x.what = a->>'what';
  if not found or pg_catalog.jsonb_typeof(a->'words') is distinct from 'string' or said <> pg_catalog.btrim(said) or said ~ '[[:cntrl:]]' or pg_catalog.char_length(said) > 100 then perform ranch.no('bad_request'); end if;
  if g.what = 'note' and said = '' then return '{"ok": false, "code": "empty"}'; end if;
  if (select count(*) from ranch.mail x where x.world_id = m.world_id and x.seat = m.seat and x.opened is null) >= 3 then return '{"ok": false, "code": "full"}'; end if;
  if exists (select 1 from pg_catalog.jsonb_each_text(g.cost) k where coalesce((select b.n from ranch.basket b where b.world_id = m.world_id and b.item = k.key), 0) < k.value::int) then return '{"ok": false, "code": "short"}'; end if;
  for c in select * from pg_catalog.jsonb_each_text(g.cost) loop update ranch.basket set n = n - c.value::int where world_id = m.world_id and item = c.key; end loop;
  insert into ranch.mail as x (world_id, seat, what, words) values (m.world_id, m.seat, g.what, said) returning x.id into made;
  perform ranch.note(m, 'post', case g.what when 'note' then 'note' else 'gift' end, pg_catalog.jsonb_build_object('id', made));
  return pg_catalog.jsonb_build_object('ok', true, 'id', made);
end $$;

-- one of the letters: theirs to open, or mine to take back
create function ranch.letter(m ranch.members, a jsonb, mine boolean) returns ranch.mail language plpgsql set search_path = '' as $$
declare x ranch.mail;
begin
  perform ranch.only(a, 'id');
  if pg_catalog.jsonb_typeof(a->'id') is distinct from 'string' or a->>'id' !~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then perform ranch.no('bad_request'); end if;
  select * into x from ranch.mail l where l.world_id = m.world_id and l.id = (a->>'id')::uuid and (l.seat = m.seat) = mine for update;
  return x;
end $$;
create function ranch.act_unpost(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare x ranch.mail := ranch.letter(m, a, true); c record;
begin
  if x.id is null then return '{"ok": false, "code": "gone"}'; end if;
  if x.opened is not null then return '{"ok": false, "code": "opened"}'; end if;
  for c in select k.* from ranch.gifts g, pg_catalog.jsonb_each_text(g.cost) k where g.what = x.what loop perform ranch.add(m.world_id, c.key, c.value::int); end loop;
  delete from ranch.mail l where l.world_id = m.world_id and l.id = x.id;
  delete from ranch.events e where e.world_id = m.world_id and e.kind = 'post' and e.data->>'id' = x.id::text;
  perform ranch.bump(m.world_id);
  return '{"ok": true}';
end $$;
create function ranch.act_open(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare x ranch.mail := ranch.letter(m, a, false);
begin
  if x.id is null then return '{"ok": false, "code": "gone"}'; end if;
  if x.opened is not null then return '{"ok": true, "same": true}'; end if;
  update ranch.mail l set opened = pg_catalog.clock_timestamp() where l.world_id = m.world_id and l.id = x.id;
  perform ranch.bump(m.world_id);
  return '{"ok": true}';
end $$;
create function ranch.act_heart(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare x ranch.mail := ranch.letter(m, a, false);
begin
  if x.id is null then return '{"ok": false, "code": "gone"}'; end if;
  if x.opened is null then return '{"ok": false, "code": "shut"}'; end if;
  if x.heart is not null then return '{"ok": true, "same": true}'; end if;
  update ranch.mail l set heart = pg_catalog.clock_timestamp() where l.world_id = m.world_id and l.id = x.id;
  perform ranch.note(m, 'heart', x.what, pg_catalog.jsonb_build_object('id', x.id));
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
    else perform ranch.no('bad_request');
  end case;
  return null;
end $$;

-- what's in the mailbox, as this one of them may see it: all that's still shut, and the last twelve that were opened
create function ranch.post_now(m ranch.members) returns jsonb language sql stable set search_path = '' as $$
  select pg_catalog.jsonb_build_object('post', coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('id', x.id, 'by', x.seat, 't', ranch.ms(x.t), 'gift', x.what <> 'note', 'opened', ranch.ms(x.opened), 'heart', ranch.ms(x.heart))
    || case when x.seat = m.seat or x.opened is not null then pg_catalog.jsonb_build_object('what', x.what, 'words', x.words) else '{}'::jsonb end order by x.t desc, x.id), '[]'::jsonb))
  from (select l.*, pg_catalog.row_number() over (partition by l.opened is null order by l.opened desc, l.t desc, l.id) k from ranch.mail l where l.world_id = m.world_id) x where x.opened is null or x.k <= 12 $$;
create or replace function ranch.picture(m ranch.members) returns jsonb language plpgsql stable set search_path = '' as $$
declare w ranch.worlds; o ranch.members;
begin
  select * into strict w from ranch.worlds where id = m.world_id;
  select * into o from ranch.members where world_id = m.world_id and seat <> m.seat;
  return pg_catalog.jsonb_build_object('schema', w.schema, 'rev', w.rev, 'now', ranch.ms(pg_catalog.clock_timestamp()), 'key', w.key, 'open', w.open_beds, 'order', pg_catalog.to_jsonb(ranch.bed_order()),
    'me', pg_catalog.jsonb_build_object('seat', m.seat, 'name', m.name, 'look', m.look, 'seen', m.seen, 'gen', m.gen),
    'other', pg_catalog.jsonb_build_object('seat', o.seat, 'name', o.name, 'look', o.look, 'gen', o.gen),
    'beds', ranch.beds_now(w.id), 'basket', ranch.basket_now(w.id), 'ball', ranch.ball_now(w.id), 'events', ranch.events_now(w.id)) || ranch.spot_now(w.id) || ranch.pond_now(m) || ranch.rooms_now(w.id) || ranch.works_now(w.id) || ranch.post_now(m);
end $$;
revoke all on all functions in schema ranch from public, anon;
