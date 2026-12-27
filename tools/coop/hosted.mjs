// Everything in supabase/migrations as one file, to paste into the online development project's
// SQL editor (docs/coop-setup.md). Reads files and writes one; never talks to a database.
//
//   node tools/coop/hosted.mjs                          writes supabase/hosted.sql
//   node tools/coop/hosted.mjs --check                  says whether it's up to date
//   node tools/coop/hosted.mjs --after 20261227060000   prints only what's newer, for a project that has the rest
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), DIR = path.join(ROOT, 'supabase/migrations'), OUT = path.join(ROOT, 'supabase/hosted.sql');
const quote = s => `'${s.replace(/'/g, "''")}'`;
export function joined(after = '') {
  const all = fs.readdirSync(DIR).filter(f => /^\d{14}_\w+\.sql$/.test(f)).sort(), list = all.filter(f => f.slice(0, 14) > after), first = list.length === all.length;
  if (!list.length) throw new Error('nothing newer than ' + after);
  return `-- Our Ranch${first ? ': everything it keeps, and the rules about it' : ', what’s new'}. Made by tools/coop/hosted.mjs from supabase/migrations: change those, not this.
-- For a development project of its own (docs/coop-setup.md). All of it goes in, or none of it.
begin;
do $$ begin
  ${first ? `if exists (select from pg_namespace where nspname = 'ranch') then raise exception 'There is a ranch in this project already. Nothing has been changed.'; end if;`
    : `if (select max(version) from supabase_migrations.schema_migrations) is distinct from ${quote(all[all.indexOf(list[0]) - 1].slice(0, 14))} then raise exception 'This project is not at the version this follows on from. Nothing has been changed.'; end if;`}
end $$;

${list.map(f => `-- ================================================================ ${f}\n${fs.readFileSync(path.join(DIR, f), 'utf8').trim()}\n`).join('\n')}
-- ================================================================ which of them are in, where the supabase command looks for it
create schema if not exists supabase_migrations;
create table if not exists supabase_migrations.schema_migrations (version text not null primary key);
alter table supabase_migrations.schema_migrations add column if not exists statements text[], add column if not exists name text;
insert into supabase_migrations.schema_migrations (version, name) values ${list.map(f => `(${quote(f.slice(0, 14))}, ${quote(f.slice(15, -4))})`).join(', ')};
commit;
`;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [what, v] = process.argv.slice(2);
  if (what === '--after') process.stdout.write(joined(v || ''));
  else if (what === '--check') { const ok = fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === joined(); console.log(ok ? 'up to date' : 'out of date: node tools/coop/hosted.mjs'); process.exitCode = ok ? 0 : 1; }
  else { fs.writeFileSync(OUT, joined()); console.log('supabase/hosted.sql'); }
}
