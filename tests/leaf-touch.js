const {run, seed, open, ready, LATE, KEY} = require('./lib')
run({
  'the leaf opens from the bottom bar': async ({ctx, url, is}) => {
    const s = JSON.parse(LATE[KEY])
    s.zone = 'home'
    s.clock = new Date().setHours(10, 0, 0, 0)
    delete s.seen
    await seed(ctx, url, JSON.stringify(s))
    const p = await open(ctx, url)
    await ready(p)
    await p.waitForFunction(() => !modal() && !G.dmCard && !MG && !G.fade)
    const rect = await p.locator('#leaf').boundingBox()
    const x = rect.x + rect.width / 2
    const y = rect.y + rect.height / 2
    const target = await p.evaluate(([x, y]) => {
      const el = document.elementFromPoint(x, y)
      return el.closest('button')?.id || el.id
    }, [x, y])
    is('the center of the leaf belongs to its button', target === 'leaf', target)
    await p.touchscreen.tap(x, y)
    const opened = await p.waitForFunction(() => !!G.dmCard, null, {timeout: 1500})
      .then(() => true, () => false)
    is('the tap opens the card', opened)
  }
})
