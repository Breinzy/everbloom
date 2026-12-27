-- Our Ranch, 12: habits. What the pups and Queso have taken to, and how they say hello.
--
-- Two things, kept apart. Where they like to be is the ranch's: a pat from either of the two counts
-- towards the place it was given in, and it's the same animal in the same place on both phones. How
-- they say hello is each person's own: it goes by that person's pats and nobody else's, and only
-- they're told. Both only ever go up, a little at a time and never for tapping a lot. There's no
-- mood to keep up, and being away takes nothing off.

create table ranch.haunts (pet text not null check (pet in ('grey', 'blonde', 'cat')), place text not null, primary key (pet, place));
insert into ranch.haunts values ('grey', 'ball'), ('grey', 'seat'), ('blonde', 'bed'), ('blonde', 'door'), ('blonde', 'pond'),
  ('cat', 'chair'), ('cat', 'cattree'), ('cat', 'beanbag'), ('cat', 'blanket'), ('cat', 'rug_heart'), ('cat', 'rug_cloud'), ('cat', 'sill'), ('cat', 'bed'), ('cat', 'tank'), ('cat', 'by');
create table ranch.fond (                                                    -- the two of them's, together
  world_id uuid not null references ranch.worlds on delete cascade, pet text not null, place text not null,
  n int not null, t timestamptz not null, primary key (world_id, pet, place), foreign key (pet, place) references ranch.haunts
);
create table ranch.hellos (                                                  -- and each one's own
  world_id uuid not null references ranch.worlds on delete cascade, seat text not null check (seat in ('her', 'alec')), pet text not null check (pet in ('grey', 'blonde', 'cat')),
  n int not null, t timestamptz not null, primary key (world_id, seat, pet)
);
do $$ declare t text; begin foreach t in array array['haunts', 'fond', 'hellos'] loop
  execute format('alter table ranch.%I enable row level security', t); execute format('revoke all on ranch.%I from public, anon, authenticated', t); end loop; end $$;

-- a pat. Counted once in a while: for the place, once in half an hour whoever it's from; for the hello, once in three
create function ranch.act_pat(m ranch.members, a jsonb) returns jsonb language plpgsql set search_path = '' as $$
declare t timestamptz := pg_catalog.clock_timestamp(); f int; h int;
begin
  perform ranch.only(a, 'pet', 'place');
  if pg_catalog.jsonb_typeof(a->'pet') is distinct from 'string' or pg_catalog.jsonb_typeof(a->'place') is distinct from 'string' or not exists (select 1 from ranch.haunts x where x.pet = a->>'pet' and x.place = a->>'place') then perform ranch.no('bad_request'); end if;
  insert into ranch.fond as x values (m.world_id, a->>'pet', a->>'place', 1, t) on conflict (world_id, pet, place) do update set n = x.n + 1, t = excluded.t where x.t < excluded.t - interval '30 minutes' and x.n < 99 returning x.n into f;
  insert into ranch.hellos as x values (m.world_id, m.seat, a->>'pet', 1, t) on conflict (world_id, seat, pet) do update set n = x.n + 1, t = excluded.t where x.t < excluded.t - interval '3 hours' and x.n < 99 returning x.n into h;
  if f is not null or h is not null then perform ranch.bump(m.world_id); end if;
  return pg_catalog.jsonb_build_object('ok', true, 'fond', f, 'hello', h);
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
    else perform ranch.no('bad_request');
  end case;
  return null;
end $$;

create function ranch.habits_now(m ranch.members) returns jsonb language sql stable set search_path = '' as $$
  select pg_catalog.jsonb_build_object('habits', pg_catalog.jsonb_build_object(
    'fond', (select coalesce(pg_catalog.jsonb_object_agg(x.pet, x.l), '{}'::jsonb) from (select f.pet, pg_catalog.jsonb_object_agg(f.place, pg_catalog.jsonb_build_object('n', f.n, 't', ranch.ms(f.t))) l from ranch.fond f where f.world_id = m.world_id group by f.pet) x),
    'hello', (select coalesce(pg_catalog.jsonb_object_agg(h.pet, pg_catalog.jsonb_build_object('n', h.n, 't', ranch.ms(h.t))), '{}'::jsonb) from ranch.hellos h where h.world_id = m.world_id and h.seat = m.seat))) $$;
create or replace function ranch.picture(m ranch.members) returns jsonb language plpgsql stable set search_path = '' as $$
declare w ranch.worlds; o ranch.members;
begin
  select * into strict w from ranch.worlds where id = m.world_id;
  select * into o from ranch.members where world_id = m.world_id and seat <> m.seat;
  return pg_catalog.jsonb_build_object('schema', w.schema, 'rev', w.rev, 'now', ranch.ms(pg_catalog.clock_timestamp()), 'key', w.key, 'open', w.open_beds, 'order', pg_catalog.to_jsonb(ranch.bed_order()),
    'me', pg_catalog.jsonb_build_object('seat', m.seat, 'name', m.name, 'look', m.look, 'seen', m.seen, 'gen', m.gen),
    'other', pg_catalog.jsonb_build_object('seat', o.seat, 'name', o.name, 'look', o.look, 'gen', o.gen),
    'beds', ranch.beds_now(w.id), 'basket', ranch.basket_now(w.id), 'ball', ranch.ball_now(w.id), 'events', ranch.events_now(w.id)) || ranch.spot_now(w.id) || ranch.pond_now(m) || ranch.rooms_now(w.id) || ranch.works_now(w.id) || ranch.post_now(m) || ranch.album_now(w.id) || ranch.pups_now(w.id) || ranch.habits_now(m);
end $$;
revoke all on all functions in schema ranch from public, anon;
