-- Our Ranch, 4: one plants, the other waters, and it grows whether anybody's here or not.
--
-- Nothing runs in the background. A bed keeps when it was watered and how long it had left to
-- grow, and whether it's ready is worked out when somebody looks, and again when they pick it.

alter table ranch.members add column client int not null default 0;             -- the build of the game they came in with

create function ranch.act_plant(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare b ranch.beds; c ranch.crops; w ranch.worlds; id text := gen_random_uuid()::text;
begin
  perform ranch.only(a, 'bedId', 'crop');
  select * into b from ranch.beds where world_id = m.world_id and bed = ranch.whole(a->'bedId') for update;
  if not found then perform ranch.no('bad_request'); end if;
  select * into c from ranch.crops where crop = a->>'crop';
  if not found then perform ranch.no('bad_request'); end if;
  select * into strict w from ranch.worlds x where x.id = m.world_id;
  if pg_catalog.array_position(ranch.bed_order(), b.bed) > w.open_beds then return '{"ok": false, "code": "closed"}'; end if;
  if b.planting is not null then return '{"ok": false, "code": "taken_bed"}'; end if;
  update ranch.basket set n = n - 1 where world_id = m.world_id and item = 'seed_' || c.crop and n > 0;
  if not found then return '{"ok": false, "code": "no_seeds"}'; end if;
  update ranch.beds set v = v + 1, planting = id, crop = c.crop, left_s = c.grow, watered = null, by_seat = m.seat, wet_by = null where world_id = m.world_id and bed = b.bed;
  perform ranch.note(m, 'plant', c.crop, pg_catalog.jsonb_build_object('bed', b.bed));
  return pg_catalog.jsonb_build_object('ok', true, 'bed', b.bed, 'plantingId', id);
end $$;
create function ranch.act_water(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare b ranch.beds;
begin
  perform ranch.only(a, 'bedId', 'plantingId');
  select * into b from ranch.beds where world_id = m.world_id and bed = ranch.whole(a->'bedId') for update;
  if not found then perform ranch.no('bad_request'); end if;
  if b.planting is null or b.planting is distinct from a->>'plantingId' then return '{"ok": false, "code": "picked"}'; end if;
  if b.watered is not null then return '{"ok": false, "code": "wet"}'; end if;                        -- (once is all it needs, and twice doesn't start it over)
  update ranch.beds set v = v + 1, watered = pg_catalog.clock_timestamp(), wet_by = m.seat where world_id = m.world_id and bed = b.bed;
  perform ranch.note(m, 'water', b.crop, pg_catalog.jsonb_build_object('bed', b.bed, 'planted', b.by_seat));
  return pg_catalog.jsonb_build_object('ok', true, 'bed', b.bed);
end $$;
create or replace function ranch.turn(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
begin
  case a->>'kind'
    when 'harvest' then return ranch.act_harvest(m, a);
    when 'plant' then return ranch.act_plant(m, a);
    when 'water' then return ranch.act_water(m, a);
    else perform ranch.no('bad_request');
  end case;
  return null;
end $$;

-- what they've been told about: each their own, and it only goes forward
create function ranch.do_ack(w uuid, s uuid, rev bigint) returns bigint language plpgsql security definer set search_path = '' as $$
declare m ranch.members := ranch.me(w, s); top bigint; n bigint;
begin
  select x.rev into top from ranch.worlds x where x.id = w;
  update ranch.members x set seen = greatest(x.seen, least(rev, top)) where x.user_id = m.user_id returning x.seen into n;
  return n;
end $$;
create function public.ranch_ack(world uuid, session uuid, rev bigint) returns bigint language sql security invoker set search_path = '' as $$ select ranch.do_ack(world, session, rev) $$;

-- a build of the game that's too old can't change anything, even if it was already in
create or replace function ranch.me(w uuid, s uuid) returns ranch.members language plpgsql set search_path = '' as $$
declare m ranch.members; u uuid := auth.uid();
begin
  if u is null then perform ranch.no('signed_out'); end if;
  select * into m from ranch.members where world_id = w and user_id = u;
  if not found then perform ranch.no('stranger'); end if;
  if s is null or m.session is distinct from s then perform ranch.no('taken'); end if;
  if m.client < (select need from ranch.worlds where id = w) then perform ranch.no('update'); end if;
  return m;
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
  perform ranch.tell(w.id, was, '{"kind":"moved"}');
  return pg_catalog.jsonb_build_object('world', w.id, 'seat', m.seat, 'session', m.session, 'gen', m.gen, 'key', w.key, 'snapshot', ranch.picture(m));
end $$;
revoke all on all functions in schema ranch from public, anon;
revoke all on function public.ranch_ack(uuid, uuid, bigint) from public, anon;
grant execute on function ranch.do_ack(uuid, uuid, bigint), public.ranch_ack(uuid, uuid, bigint) to authenticated;
