-- Our Ranch, 3: a tap that can't be lost or done twice, starting with picking a ripe bed.
--
-- Every tap that changes something for good has a name of its own (actionId), kept on the phone
-- till it's answered. The ranch does the whole of it or none of it, one tap at a time, and keeps
-- the answer: ask again with the same name and it's the same answer, not another harvest.

create table ranch.actions (
  world_id uuid not null references ranch.worlds on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  action_id text not null check (char_length(action_id) between 8 and 64),
  request jsonb not null,
  result jsonb not null,
  rev bigint not null,
  t timestamptz not null default now(),
  primary key (world_id, user_id, action_id)
);
create table ranch.events (
  world_id uuid not null references ranch.worlds on delete cascade,
  rev bigint not null,
  seat text not null check (seat in ('her', 'alec')),
  kind text not null,
  subject text not null,
  data jsonb not null default '{}',
  at int[],                                                                  -- where on the map, if it's somewhere to go and see
  t timestamptz not null,
  primary key (world_id, rev)
);
alter table ranch.actions enable row level security;
alter table ranch.events enable row level security;
revoke all on ranch.actions, ranch.events from public, anon, authenticated;

create function ranch.events_now(w uuid) returns jsonb language sql stable set search_path = '' as $$
  select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('rev', e.rev, 'seat', e.seat, 'kind', e.kind, 'subject', e.subject, 'data', e.data, 'at', e.at, 't', ranch.ms(e.t)) order by e.rev), '[]'::jsonb)
  from (select * from ranch.events where world_id = w order by rev desc limit 40) e $$;
create function ranch.bump(w uuid) returns bigint language sql set search_path = '' as $$ update ranch.worlds set rev = rev + 1 where id = w returning rev $$;
create function ranch.note(m ranch.members, kind text, subject text, data jsonb default '{}', at int[] default null) returns void language sql set search_path = '' as $$
  insert into ranch.events (world_id, rev, seat, kind, subject, data, at, t) values (m.world_id, ranch.bump(m.world_id), m.seat, kind, subject, data, at, pg_catalog.clock_timestamp()) $$;
create function ranch.add(w uuid, what text, many int) returns void language sql set search_path = '' as $$
  insert into ranch.basket as k (world_id, item, n) values (w, what, many) on conflict (world_id, item) do update set n = k.n + excluded.n $$;

-- ---------------------------------------------------------------- picking
create function ranch.act_harvest(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare b ranch.beds; c ranch.crops; seeds int;
begin
  perform ranch.only(a, 'bedId', 'plantingId');
  select * into b from ranch.beds where world_id = m.world_id and bed = ranch.whole(a->'bedId') for update;
  if not found then perform ranch.no('bad_request'); end if;
  if b.planting is null or b.planting is distinct from a->>'plantingId' then return '{"ok": false, "code": "picked"}'; end if;
  if b.watered is null or pg_catalog.clock_timestamp() < b.watered + pg_catalog.make_interval(secs => b.left_s) then return '{"ok": false, "code": "not_ripe"}'; end if;
  select * into strict c from ranch.crops where crop = b.crop;
  seeds := 1 + (case when pg_catalog.random() < .5 then 1 else 0 end);
  perform ranch.add(m.world_id, c.crop, c.yields);
  perform ranch.add(m.world_id, 'seed_' || c.crop, seeds);
  update ranch.beds set v = v + 1, planting = null, crop = null, left_s = 0, watered = null, by_seat = null, wet_by = null where world_id = m.world_id and bed = b.bed;
  perform ranch.note(m, 'harvest', c.crop, pg_catalog.jsonb_build_object('bed', b.bed, 'n', c.yields, 'planted', b.by_seat));
  return pg_catalog.jsonb_build_object('ok', true, 'bed', b.bed, 'got', pg_catalog.jsonb_build_object(c.crop, c.yields, 'seed_' || c.crop, seeds));
end $$;

-- what each kind of tap does. (Later migrations put more in it)
create function ranch.turn(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
begin
  case a->>'kind'
    when 'harvest' then return ranch.act_harvest(m, a);
    else perform ranch.no('bad_request');
  end case;
  return null;
end $$;

create or replace function ranch.do_act(w uuid, s uuid, request jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare m ranch.members := ranch.my_turn(w, s); r jsonb; had ranch.actions; was bigint; is_ bigint; k uuid;
begin
  if pg_catalog.jsonb_typeof(request) is distinct from 'object' or pg_catalog.octet_length(request::text) > 2000 then perform ranch.no('bad_request'); end if;
  if request->>'kind' in ('throw', 'recall') then
    r := ranch.aim(m, request);
    return pg_catalog.jsonb_build_object('result', r, 'snapshot', ranch.picture(m));
  end if;
  if coalesce(request->>'actionId', '') !~ '^[0-9a-zA-Z-]{8,64}$' then perform ranch.no('bad_request'); end if;
  select * into had from ranch.actions x where x.world_id = w and x.user_id = m.user_id and x.action_id = do_act.request->>'actionId';
  if found then
    if had.request <> request then perform ranch.no('reused'); end if;
    return pg_catalog.jsonb_build_object('result', had.result, 'again', true, 'snapshot', ranch.picture(m));
  end if;
  select rev into was from ranch.worlds where id = w;
  r := ranch.turn(m, request);
  select rev, key into is_, k from ranch.worlds where id = w;
  insert into ranch.actions (world_id, user_id, action_id, request, result, rev) values (w, m.user_id, request->>'actionId', request, r, is_);
  if is_ > was then perform ranch.tell(w, k, pg_catalog.jsonb_build_object('kind', 'rev', 'rev', is_)); end if;
  return pg_catalog.jsonb_build_object('result', r, 'snapshot', ranch.picture(m));
end $$;
-- did that tap go in? (Null: it never got here)
create function ranch.do_receipt(w uuid, s uuid, action text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare m ranch.members := ranch.me(w, s);
begin return (select pg_catalog.jsonb_build_object('result', result) from ranch.actions where world_id = w and user_id = m.user_id and action_id = action); end $$;
create function public.ranch_receipt(world uuid, session uuid, action text) returns jsonb language sql security invoker set search_path = '' as $$ select ranch.do_receipt(world, session, action) $$;

create or replace function ranch.picture(m ranch.members) returns jsonb language plpgsql stable set search_path = '' as $$
declare w ranch.worlds; o ranch.members;
begin
  select * into strict w from ranch.worlds where id = m.world_id;
  select * into o from ranch.members where world_id = m.world_id and seat <> m.seat;
  return pg_catalog.jsonb_build_object('schema', w.schema, 'rev', w.rev, 'now', ranch.ms(pg_catalog.clock_timestamp()), 'key', w.key, 'open', w.open_beds, 'order', pg_catalog.to_jsonb(ranch.bed_order()),
    'me', pg_catalog.jsonb_build_object('seat', m.seat, 'name', m.name, 'look', m.look, 'seen', m.seen, 'gen', m.gen),
    'other', pg_catalog.jsonb_build_object('seat', o.seat, 'name', o.name, 'look', o.look, 'gen', o.gen),
    'beds', ranch.beds_now(w.id), 'basket', ranch.basket_now(w.id), 'ball', ranch.ball_now(w.id), 'events', ranch.events_now(w.id));
end $$;

revoke all on all functions in schema ranch from public, anon;
revoke all on function public.ranch_receipt(uuid, uuid, text) from public, anon;
grant execute on function ranch.do_receipt(uuid, uuid, text), public.ranch_receipt(uuid, uuid, text) to authenticated;
