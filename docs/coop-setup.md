# Our Ranch: putting the private preview on two phones

For testing only. None of this touches the live game, `main`, production settings or anybody's save.

There are two ways to look at it:

| | What it needs | What you get |
|---|---|---|
| **Practice ranch** | nothing: "Try the practice ranch" at the gate of the shared one's preview (`practice-ranch.html`). Or a preview of nothing else, with `EB_COOP_PREVIEW=1` and `EB_COOP_PRETEND=1` | one person, one phone, and it's only kept there. In Our Book you can be the other one, push the clock on an hour, or start again |
| **The shared one** | an online development database (below) | the two of you, two phones, everything kept |

## 1. A database of its own

1. At supabase.com make a **new, empty project** for this and nothing else. Name it something like
   `everbloom-ranch-dev`. The free plan is enough. (It sleeps after about a week with nobody on it and
   can be woken from its own page, with everything still there.)
2. **SQL Editor → New query.** Paste in the whole of `supabase/hosted.sql` and run it. All of it goes in or
   none of it does, and it won't run on a project that has a ranch already.
3. **Authentication → sign-in settings:** turn off letting new people sign up. Leave email on.
4. **Realtime → Settings:** turn off public access to channels.
5. **Authentication → Users → Add user**, twice: one for each of you, with a password of ten characters
   or more, and marked as confirmed. Nobody else can make an account.
6. **SQL Editor** again, with your own four things put in. This makes the ranch:

   ```sql
   select ranch.make_world(
     (select id from auth.users where email = 'HER EMAIL'),
     (select id from auth.users where email = 'YOUR EMAIL'),
     'HER NAME', 'YOUR NAME');
   ```

   A long code comes back. If an address was mistyped it stops and makes nothing.

Never put the emails, names or passwords in the repository: it's public.

## 2. Telling the preview where it is

In Vercel: project **everbloom → Settings → Environment Variables**. For **Preview only**, and only the branch
`claude/modest-wright-w1wq2x`:

| Name | Value |
|---|---|
| `EB_COOP_PREVIEW` | `1` |
| `EB_COOP_URL` | the project's address, `https://….supabase.co` |
| `EB_COOP_KEY` | its **publishable** key, which starts `sb_publishable_` |

Take `EB_COOP_PRETEND` away if it's there: the build stops if it finds both. Never tick Production. (If somebody
does, the live game's still built exactly as it was. `tests/coop/isolation.js` checks that.) No secret
or service key goes anywhere near this, and the build refuses one.

Then redeploy the branch's newest preview.

## 3. On the phones

Previews are behind Vercel's own login. You have one; she doesn't, so she needs a share link to that preview.
Open it in Safari, tap **Our Ranch**, and sign in. Leave the Everbloom on her Home Screen alone: her story's in
that one, and this page can't see it or change it.

## Starting the test ranch over

This empties the shared test ranch and nothing else. Then do step 1.6 again.

```sql
delete from ranch.worlds;
```

## Shutting the gate

- **At once, for everybody**, and nothing's lost. In the SQL editor:

  ```sql
  revoke execute on function public.ranch_join(int) from authenticated;
  update ranch.members set session = null;
  ```

  Both phones are put back at the gate, which says it's shut for now. To open it again:

  ```sql
  grant execute on function public.ranch_join(int) to authenticated;
  ```

- **For good:** take `EB_COOP_PREVIEW` out of Vercel and redeploy. The preview's the solo game again.

## Going back to an earlier preview

Every push keeps its own preview in Vercel. Open the last good one from the list of deployments. The database only
ever gains things, so an older page still works with it, until a change says otherwise by raising the number in
`ranch_join`; then an older page says there's a newer Everbloom and stops. Never undo a migration by hand.

## When the database changes later

Add a file to `supabase/migrations`, run `node tools/coop/hosted.mjs`, and commit both. For a project that's already set
up, `node tools/coop/hosted.mjs --after <the last version it has>` prints only what's new. It checks it's on the right one first.
