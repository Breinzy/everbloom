-- Our Ranch, 5: a place you make together at Lily Pond.
--
-- Three strawberries for the kit, once, whoever asks and however many times. The kit stands by
-- the bench and belongs to the place, not to whoever paid. Either of them unpacks it, once.
-- After that each thing there has a choice of its own, and a number that goes up when it's
-- changed, so two people changing two things both get their way.

create table ranch.projects (
  world_id uuid not null references ranch.worlds on delete cascade,
  site text not null check (site = 'spot'),
  state text not null default 'unbuilt' check (state in ('unbuilt', 'ready', 'built')),
  v int not null default 1,
  paid_by text, built_by text,
  primary key (world_id, site)
);
create table ranch.styles (slot text not null, choice text not null, n int not null, primary key (slot, choice));   -- n 0: how it comes out of the kit
insert into ranch.styles values ('cushion', 'rose', 0), ('cushion', 'meadow', 1), ('glow', 'honey', 0), ('glow', 'moon', 1);
create table ranch.fixtures (
  world_id uuid not null, site text not null, slot text not null, choice text not null,
  v int not null default 1, by_seat text,
  primary key (world_id, site, slot),
  foreign key (world_id, site) references ranch.projects on delete cascade,
  foreign key (slot, choice) references ranch.styles
);
alter table ranch.projects enable row level security;
alter table ranch.styles enable row level security;
alter table ranch.fixtures enable row level security;
revoke all on ranch.projects, ranch.styles, ranch.fixtures from public, anon, authenticated;
insert into ranch.projects (world_id, site) select id, 'spot' from ranch.worlds;
create function ranch.spot_for() returns trigger language plpgsql set search_path = '' as $$ begin insert into ranch.projects (world_id, site) values (new.id, 'spot'); return new; end $$;
create trigger spot_for after insert on ranch.worlds for each row execute function ranch.spot_for();

create function ranch.act_fund(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare p ranch.projects;
begin
  perform ranch.only(a, 'kind');
  select * into strict p from ranch.projects where world_id = m.world_id and site = 'spot' for update;
  if p.state <> 'unbuilt' then return '{"ok": false, "code": "have_it"}'; end if;
  update ranch.basket set n = n - 3 where world_id = m.world_id and item = 'strawberry' and n >= 3;
  if not found then return '{"ok": false, "code": "short"}'; end if;
  update ranch.projects set state = 'ready', v = v + 1, paid_by = m.seat where world_id = m.world_id and site = 'spot';
  perform ranch.note(m, 'fund', 'spot', '{}', array[673, 530]);
  return '{"ok": true}';
end $$;
create function ranch.act_unpack(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare p ranch.projects;
begin
  perform ranch.only(a, 'kind');
  select * into strict p from ranch.projects where world_id = m.world_id and site = 'spot' for update;
  if p.state <> 'ready' then return pg_catalog.jsonb_build_object('ok', false, 'code', p.state); end if;
  update ranch.projects set state = 'built', v = v + 1, built_by = m.seat where world_id = m.world_id and site = 'spot';
  insert into ranch.fixtures (world_id, site, slot, choice) select m.world_id, 'spot', slot, choice from ranch.styles where n = 0;
  perform ranch.note(m, 'build', 'spot', pg_catalog.jsonb_build_object('paid', p.paid_by), array[673, 530]);
  return '{"ok": true}';
end $$;
create function ranch.act_decorate(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare f ranch.fixtures;
begin
  perform ranch.only(a, 'slot', 'choice', 'v');
  if not exists (select 1 from ranch.styles s where s.slot = a->>'slot' and s.choice = a->>'choice') then perform ranch.no('bad_request'); end if;
  select * into f from ranch.fixtures x where x.world_id = m.world_id and x.site = 'spot' and x.slot = a->>'slot' for update;
  if not found then return '{"ok": false, "code": "unbuilt"}'; end if;
  if f.v <> ranch.whole(a->'v') then return pg_catalog.jsonb_build_object('ok', false, 'code', 'changed', 'now', f.choice, 'by', f.by_seat); end if;
  if f.choice = a->>'choice' then return '{"ok": true, "same": true}'; end if;
  update ranch.fixtures x set choice = a->>'choice', v = f.v + 1, by_seat = m.seat where x.world_id = m.world_id and x.site = 'spot' and x.slot = f.slot;
  perform ranch.note(m, 'decorate', f.slot, pg_catalog.jsonb_build_object('choice', a->>'choice'), array[673, 530]);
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
    else perform ranch.no('bad_request');
  end case;
  return null;
end $$;

-- the pond's part of the picture
create function ranch.spot_now(w uuid) returns jsonb language sql stable set search_path = '' as $$
  select pg_catalog.jsonb_build_object('site', (select pg_catalog.jsonb_build_object('state', state, 'v', v, 'paid', paid_by, 'built', built_by) from ranch.projects where world_id = w and site = 'spot'),
    'fix', (select coalesce(pg_catalog.jsonb_object_agg(slot, pg_catalog.jsonb_build_object('c', choice, 'v', v, 'by', by_seat)), '{}'::jsonb) from ranch.fixtures where world_id = w and site = 'spot')) $$;
create or replace function ranch.picture(m ranch.members) returns jsonb language plpgsql stable set search_path = '' as $$
declare w ranch.worlds; o ranch.members;
begin
  select * into strict w from ranch.worlds where id = m.world_id;
  select * into o from ranch.members where world_id = m.world_id and seat <> m.seat;
  return pg_catalog.jsonb_build_object('schema', w.schema, 'rev', w.rev, 'now', ranch.ms(pg_catalog.clock_timestamp()), 'key', w.key, 'open', w.open_beds, 'order', pg_catalog.to_jsonb(ranch.bed_order()),
    'me', pg_catalog.jsonb_build_object('seat', m.seat, 'name', m.name, 'look', m.look, 'seen', m.seen, 'gen', m.gen),
    'other', pg_catalog.jsonb_build_object('seat', o.seat, 'name', o.name, 'look', o.look, 'gen', o.gen),
    'beds', ranch.beds_now(w.id), 'basket', ranch.basket_now(w.id), 'ball', ranch.ball_now(w.id), 'events', ranch.events_now(w.id)) || ranch.spot_now(w.id);
end $$;
revoke all on all functions in schema ranch from public, anon;
