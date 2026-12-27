// The development database, for whoever's working on this: where it is, and a ranch with two
// made-up people in it. Trusted tooling, run by hand or by the checks. None of it goes to a phone.
//
//   node tools/coop/dev.mjs pair                     two made-up accounts and a new ranch, here
//   node tools/coop/dev.mjs world a@x.test b@x.test "Her name" "His name" [look.json]
//                                                    a new ranch for two accounts that exist already
//
// It only works on a database on this computer. (The hosted development project is set up by its
// owner, with supabase/hosted.sql: docs/coop-progress.md says how.)
import {execFileSync} from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import pg from 'pg';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
let known = null;
export function stack() {
  if (known) return known;
  const cli = process.env.SUPABASE_CLI ? [process.env.SUPABASE_CLI] : ['npx', '--yes', 'supabase@3.8.0'];
  const s = JSON.parse(execFileSync(cli[0], [...cli.slice(1), 'status', '-o', 'json'], {cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']}));
  for (const k of ['API_URL', 'DB_URL']) if (!['127.0.0.1', 'localhost'].includes(new URL(s[k]).hostname)) throw new Error(`${k} isn't on this computer, so nothing's been done`);
  return known = {url: s.API_URL, key: s.PUBLISHABLE_KEY, secret: s.SECRET_KEY, db: s.DB_URL};
}
let pool = null;
export const db = (text, values) => (pool = pool || new pg.Pool({connectionString: stack().db, max: 4})).query(text, values).then(r => r.rows);
export const done = () => pool && pool.end();
// somebody who can sign in. (Made by the owner's key: nobody can make their own)
export async function person(tag = 'p') {
  const s = stack(), email = `${tag}-${crypto.randomBytes(5).toString('hex')}@ranch.test`, password = crypto.randomBytes(12).toString('base64url');
  const r = await fetch(s.url + '/auth/v1/admin/users', {method: 'POST', headers: {apikey: s.secret, 'content-type': 'application/json'}, body: JSON.stringify({email, password, email_confirm: true})});
  if (!r.ok) throw new Error('no account made: ' + r.status + ' ' + (await r.text()).slice(0, 200));
  return {email, password, id: (await r.json()).id};
}
export async function pair(names = ['Wren', 'Alec']) {
  const [her, alec] = await Promise.all([person('her'), person('alec')]);
  const [{w}] = await db('select ranch.make_world($1, $2, $3, $4) as w', [her.id, alec.id, ...names]);
  return {her, alec, world: w};
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [what, a, b, na, nb, look] = process.argv.slice(2);
  if (what === 'pair') console.log(await pair());
  else if (what === 'world') {
    const id = async e => { const [u] = await db('select id from auth.users where email = $1', [e]); if (!u) throw new Error('no account: ' + e); return u.id; };
    const [{w}] = await db('select ranch.make_world($1, $2, $3, $4, $5) as w', [await id(a), await id(b), na, nb, look ? fs.readFileSync(look, 'utf8') : null]);
    console.log('made', w);
  } else console.log('pair, or world?');
  await done();
}
