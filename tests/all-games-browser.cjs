// Check every All games card in the launcher and single-file download.
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const serve = require('./server.cjs');

(async () => {
  const fixture = serve();
  await new Promise(resolve => fixture.app.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + fixture.app.address().port;
  const browser = await (process.env.WEBKIT ? webkit.launch() : chromium.launch({ channel: 'chromium' }));
  try {
    for (const surface of ['/', '/download/forkade.html']) {
      for (const width of [390, 1280]) {
        const page = await browser.newPage({ viewport: { width, height: 844 }, serviceWorkers: 'block', reducedMotion: 'reduce' });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
        await page.goto(base + surface + '?games=1');
        const ids = await page.evaluate(() => Forkade.registry.map(game => game.id).concat(['echo3d', 'rampage', 'rumble']));
        assert.equal(new Set(ids).size, 14);
        for (const id of ids) {
          const card = page.locator('#grid .card[data-game="' + id + '"]').first();
          assert.ok(await card.isVisible(), id + ' remains in All games');
          await card.scrollIntoViewIfNeeded();
          const box = await card.boundingBox();
          assert.ok(box.width >= 44 && box.height >= 44, id + ' has a 44px target');
        }
        assert.deepEqual((await page.evaluate(require('./style.cjs'))).fail, []);
        assert.deepEqual(errors, []);
        await page.close();
      }
    }
    console.log('All 14 games visible in web/dist at 390/1280 with zero console errors');
  } finally {
    await browser.close();
    fixture.app.close();
    fixture.restore();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
