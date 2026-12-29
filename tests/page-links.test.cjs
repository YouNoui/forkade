const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const config = require('../vercel.json');
const web = path.resolve(__dirname, '../web');
const origin = 'https://playforkade.com';
const read = file => fs.readFileSync(path.join(web, file), 'utf8');
const routes = config.rewrites.slice(0, config.rewrites.findIndex(r => r.source === '/:path*'));

test('standalone pages resolve before the launcher fallback', () => {
  assert.equal(config.rewrites.at(-1).source, '/:path*');
  for (const name of ['terms', 'privacy', 'guidelines', 'fair', 'delete', 'playground']) {
    assert.equal(routes.find(r => r.source === '/' + name)?.destination, '/' + name + '.html');
    assert.notEqual(read(name + '.html'), read('index.html'));
  }
});

test('local page links and sitemap entries have a file, redirect or explicit route', () => {
  const targets = new Set();
  function check(href, base) {
    const url = new URL(href, base);
    if (url.origin !== origin) return;
    const p = url.pathname;
    targets.add(p);
    if (p === '/') return;
    const redirect = config.redirects.find(r => r.source === p);
    if (redirect) return check(redirect.destination, origin);
    const file = routes.find(r => r.source === p)?.destination || p;
    assert.ok(fs.statSync(path.join(web, file), {throwIfNoEntry:false})?.isFile(), base + ' → ' + p);
  }
  for (const file of fs.readdirSync(web, {recursive:true})) {
    if (!/\.(html|js)$/.test(file)) continue;
    const html = read(file);
    const base = new URL(html.match(/<base\s+href=["']([^"']+)/i)?.[1] || (file.endsWith('.js') ? '/' : file.replaceAll('\\','/')), origin);
    for (const [, href] of html.matchAll(/<a\b[^>]*?\bhref\s*=\s*["']([^"']+)["']/gi)) check(href, base);
  }
  for (const [, href] of read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)) check(href, origin);
  for (const route of routes) {
    if (!route.source.includes(':')) check(route.source, origin);
  }
  for (const room of ['/r/:code','/r/coop/:code']) {
    assert.equal(routes.find(r => r.source === room)?.destination, '/index.html');
  }
  console.log(targets.size, 'distinct local paths checked, plus both room routes');
});

test('sitemap lists only indexable pages with a matching canonical URL', async t => {
  const {app, restore} = require('./server.cjs')();
  t.after(() => { app.close(); restore(); });
  await new Promise(resolve => app.listen(0, '127.0.0.1', resolve));
  const urls = Array.from(read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g), m => m[1]);
  assert.ok(urls.length > 0);
  assert.equal(new Set(urls).size, urls.length);
  for (const url of urls) {
    const {pathname} = new URL(url);
    assert.equal(url, origin + pathname);
    assert.doesNotMatch(pathname, /\.html$/);
    const res = await fetch('http://127.0.0.1:' + app.address().port + pathname, {redirect:'manual'});
    assert.equal(res.status, 200, url);
    assert.doesNotMatch(res.headers.get('x-robots-tag') || '', /\b(noindex|none)\b/i, url);
    const head = (await res.text()).split(/<\/head>/i)[0];
    assert.doesNotMatch(head, /<meta\b[^>]*\bname=["'](?:robots|googlebot)["'][^>]*\b(?:noindex|none)\b/i, url);
    const canonicals = Array.from(head.matchAll(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi),
      m => m[0].match(/\bhref=["']([^"']+)["']/i)?.[1]);
    assert.deepEqual(canonicals, [url], url);
  }
});
