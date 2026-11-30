#!/usr/bin/env python3
"""Build CrazyGames from the canonical single-file dist, without writing web/.

Run the normal generators first. Critical script and transport boundaries are
checked; browser tests also reject network requests and CSP violations.
"""
import argparse, base64, hashlib, json, pathlib, re, zipfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
WEB = ROOT / 'web'
SOURCE = pathlib.Path(__file__).with_name('portal')
HIDDEN = '#open-ranks,#ranks,#pb-name,#pb-post,#pb-share,#pb-percent,#daily-claim,#installbar,#ios-install,#install,#dlbox,#hero-build,.card.make,.legal,#settings .nick'
RUMBLE_HIDDEN = '#coop-bar,#post-panel,#ghost-status,#rumble-top10,#online-msg,#friends-open,label:has(#ghost-mode)'

def read(path):
    return pathlib.Path(path).read_text(encoding='utf-8')

def once(text, old, new):
    if text.count(old) != 1:
        raise ValueError('Expected one portal boundary: ' + old[:90])
    return text.replace(old, new, 1)

def section(text, start, end, replacement):
    a, b = text.index(start), text.index(end, text.index(start))
    return text[:a] + replacement + text[b:]

def script(text, name, replacement):
    original = read(WEB / name)
    if name == 'features.js':
        poster = 'data:image/jpeg;base64,' + base64.b64encode((WEB/'media/rumble-poster.jpg').read_bytes()).decode()
        original = original.replace('media/rumble-poster.jpg', poster)
        replacement = replacement.replace('media/rumble-poster.jpg', poster)
    return once(text, '<script>\n' + original + '\n</script>', '<script>\n' + replacement + '\n</script>')

def hashes(html):
    result = set()
    for attrs, code in re.findall(r'<script\b([^>]*)>([\s\S]*?)</script>', html):
        if 'application/ld+json' not in attrs:
            result.add("'sha256-" + base64.b64encode(hashlib.sha256(code.encode()).digest()).decode() + "'")
    return result

def build(output):
    if output.resolve() == WEB or WEB in output.resolve().parents:
        raise ValueError('Portal output must stay outside the normal site')
    html = read(WEB / 'download/forkade.html')
    engine = read(WEB / 'engine.js')
    engine = section(engine, '  const stats = {', '  // Procedural worlds', read(SOURCE / 'local-board.js') + '\n')
    html = script(html, 'engine.js', engine)
    settings = read(WEB / 'settings.js').replace('analytics: true', 'analytics: false').replace('delete settings.ranked;', 'delete settings.ranked; settings.analytics=false;')
    html = script(html, 'settings.js', settings)
    features = read(WEB / 'features.js').replace('analytics:true', 'analytics:false').replace('Anonymous counts are on.', 'Progress stays on this device.')
    features = section(features, '  share.onclick = async () => {', '  const dailyCard', '  share.hidden=true;\n')
    features = section(features, '  function previewMotion(){', "  if('IntersectionObserver'", '  function previewMotion(){loop.pause();}\n')
    features = once(features, "    const coop=path.match(/^r\\/coop\\/([A-HJ-NP-Z2-9]{6})$/);if(coop){window.ForkadeCoopCode=coop[1];open3D('rumble');return;}\n", '')
    html = script(html, 'features.js', features)
    html = script(html, 'promo.js', '/* Portal: no remote redemption. Local gifts remain. */')
    html = script(html, 'updates.js', '/* Portal: no service worker or install prompts. */')
    forge = read(WEB / 'forge.js')
    forge = section(forge, 'async function api(', 'function close()', "async function api(){throw Error('This challenge stays on your device.');}\n")
    forge = section(forge, 'async function trending()', 'trigger.onclick=', 'function trending(){}\n')
    forge = forge.replace('Pick three stages. Test locally. Publish only when you want to share.', 'Pick three stages. Test locally. Your settings stay on this device.')
    forge = forge.replace('Publishing shares your preset name and settings for 90 days. No text, replay or contacts. Five publishes a day.', '').replace('Popular challenges · this week', '')
    html = script(html, 'forge.js', forge)
    html = section(html, '    /* ---------- PWA: install button + service worker ---------- */', '    // ---- Landing anatomy', '')
    html = once(html, 'const http = /^https?:$/.test(location.protocol);', 'const http = false; // Portal stays on its relative index path.')
    html = section(html, '    function phoneFullscreen() {', '    function requestGame(', '    function phoneFullscreen() {}\n    function leaveFullscreen() {}\n')
    html = section(html, '    /* ---------- build-your-own card -> Playground ---------- */', '    /* ---------- player name', '')
    html = html.replace('"https://playforkade.com/playground.html"', '"#"')
    # Postbar stays as the original local reward/result UI; transport is gone.
    html = html.replace('" · local best only; no Post or badges"', '" · local best only; no badges"')
    embedded_hashes = set()
    for game, variable in [('echo3d','ECHO3D'),('rampage','RAMPAGE'),('rumble','RUMBLE')]:
        pattern = r'<script>window\.__' + variable + r'_HTML__ = (.*?);</script>'
        match = re.search(pattern, html)
        if not match:
            raise ValueError('Missing embedded ' + game)
        child = json.loads(match.group(1))
        if game == 'rumble':
            child = once(child, '<script>' + read(WEB / 'games3d/rumble-online.js') + '</script>', '<script>' + read(SOURCE / 'rumble-local.js') + '</script>')
            child = once(child, '<script>' + read(WEB / 'games3d/rumble-coop.js') + '</script>', '')
            child = once(child, '<p id="local">Progress stays here. Only Post shares your preset name, score, look and anonymous replay. No accounts, cookies or trackers.</p>', '<p id="local">Progress stays on this device. No accounts, no ads of our own, no trackers.</p>')
            child = child.replace('</head>', '<style>' + RUMBLE_HIDDEN + '{display:none!important}</style></head>')
        embedded_hashes |= hashes(child)
        html = html[:match.start()] + '<script>window.__' + variable + '_HTML__ = ' + json.dumps(child).replace('</','<\\/') + ';</script>' + html[match.end():]
    # No navigation outside the ZIP: anchors in script templates are handled too.
    html = re.sub(r'<script type="application/ld\+json">[\s\S]*?</script>', '', html)
    html = re.sub(r'<link rel="canonical"[^>]*>', '', html)
    html = re.sub(r'<meta (?:property="og:[^"]+"|name="twitter:[^"]+")[^>]*>', '', html)
    html = re.sub(r'<a\b([^>]*?)href="(?!fair\.html)[^"]*"([^>]*)>', r'<a\1\2>', html)
    html = html.replace('</head>', '<style>' + HIDDEN + ',#forge-publish,#forge-share,#forge-refresh,#forge-trending,a:not([href]){display:none!important}body{-webkit-user-select:none;user-select:none}</style></head>', 1)
    html = html.replace('</body>', '<script>' + read(SOURCE / 'launcher.js') + '</script></body>', 1)
    policy = "default-src 'none'; script-src 'wasm-unsafe-eval' " + ' '.join(sorted(hashes(html) | embedded_hashes)) + "; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; connect-src data: blob:; frame-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'"
    html = once(html, '<meta charset="utf-8">', '<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="' + policy + '">')
    # A bundled, read-only fair-play page retains the local gift/machine odds.
    fair = read(WEB / 'fair.html')
    def fair_script(match):
        name=match.group(1)
        code=engine if name=='engine.js' else settings if name=='settings.js' else read(WEB/name)
        return '<script>'+code+'</script>'
    fair = re.sub(r'<script src="([^"]+)"></script>', fair_script, fair)
    fair = re.sub(r'<a class="back"[^>]*>[\s\S]*?</a>', '', fair)
    fair = re.sub(r'<nav class="docs">[\s\S]*?</nav>', '', fair)
    fair = re.sub(r'<p style="margin-top:var\(--s5\)">[\s\S]*?</p>', '', fair)
    fair = re.sub(r'<p class="lead">[\s\S]*?</p>', '<p class="lead">Rewards and chances below come from the same local game rules used in this build. Cores cannot be bought, and progress stays on this device.</p>', fair)
    fair = re.sub(r'<a\b[^>]*href="[^"]*"[^>]*>([\s\S]*?)</a>', r'\1', fair)
    fair = re.sub(r'<link[^>]+>', '', fair)
    fair = re.sub(r'<li><b>No phone details.</b>[\s\S]*?</li>', '<li><b>Local progress.</b> No accounts, no ads of our own, no trackers. Progress and settings stay on this device.</li>', fair)
    fair = re.sub(r'<h2>Rankings</h2>[\s\S]*?</p>', '', fair)
    fair = re.sub(r'<section id="rumble-rules"[\s\S]*?</section>', '<section class="box"><h2>Echo Rumble and Forge</h2><p>Three local replay allies, seven stage types and three bosses. Rumble badge goals: 500 / 1,500 / 3,000. Normal round cores and the daily completion bonus apply. Forge lets you test three stages locally; practice earns no cores, badges or Road XP.</p></section>', fair)
    fair = re.sub(r'<p>Each hero has 2 gadget uses[\s\S]*?</p>', '<p>Each hero has two gadget uses per stage, a hit-charged super and a dash. Echoes replay abilities. Choose one of three seeded upgrades after each stage. Insane unlocks by winning Hard. Assist is Normal only. Weekly Nightmare changes at Singapore Monday midnight.</p>', fair)
    fair = re.sub(r'<p>Promo codes:[\s\S]*?</section>', '', fair)
    fair = re.sub(r'    row\("Daily top 10"[^\n]*\n', '', fair)
    fair = fair.replace('</body>', '<script>document.getElementById("percent-rule").remove();document.getElementById("ab-rule").textContent="Layout choices stay on this device. No usage counts are sent. Rules, rewards, odds and levels stay the same.";</script></body>')
    fair = fair.replace('</head>', '<style>' + read(WEB / 'ui.css') + '</style></head>')
    fair = fair.replace('<body>', '<body><a class="btn" href="index.html">Back to Forkade</a>')
    fair_policy="default-src 'none'; script-src 'wasm-unsafe-eval' "+' '.join(sorted(hashes(fair)))+policy[policy.index('; style-src'):]
    fair=once(fair,'<meta charset="utf-8">','<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+fair_policy+'"><link rel="icon" href="data:,">')
    files = {'index.html':html.encode(), 'fair.html':fair.encode(), 'LICENSE.txt':read(ROOT/'LICENSE').encode(), 'THIRD_PARTY_NOTICES.txt':read(ROOT/'THIRD_PARTY_NOTICES').encode()}
    for p in sorted((ROOT/'licenses').rglob('*')):
        if p.is_file():
            files['licenses/'+p.relative_to(ROOT/'licenses').as_posix()] = read(p).encode()
    total = sum(map(len, files.values()))
    if total > 50_000_000 or len(files) > 1500:
        raise ValueError('Basic Launch limits exceeded')
    output.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(output/'crazygames.zip', 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for name, data in sorted(files.items()):
            info = zipfile.ZipInfo(name, (2026,1,1,0,0,0));info.create_system=3;info.compress_type=zipfile.ZIP_DEFLATED;info.external_attr=0o644 << 16
            archive.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    report={'initialDownloadBytes':total,'totalBytes':total,'files':len(files),'zipBytes':(output/'crazygames.zip').stat().st_size,'indexBytes':len(files['index.html']),'sdk':False,'initialSizeRule':'Without SDK, CrazyGames counts the entire uncompressed package as initial download.','sha256':hashlib.sha256((output/'crazygames.zip').read_bytes()).hexdigest()}
    (output/'manifest.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
    print(json.dumps(report))
    return files

if __name__ == '__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--output',type=pathlib.Path,default=ROOT/'portal');args=parser.parse_args();build(args.output)
