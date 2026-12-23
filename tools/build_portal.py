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
    html = script(html, 'game-time.js', '/* Portal: no Marblepot game time; all games stay open. */')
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
    fair = read(WEB / 'fair.html').replace('<script src="/world.js" defer></script>', '')
    def fair_script(match):
        name=match.group(1).lstrip("/")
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

def build_skyhop(output):
    """A separate shell around the canonical Sky Hop simulation, never the hub."""
    if output.resolve() == WEB or WEB in output.resolve().parents:
        raise ValueError('Portal output must stay outside the normal site')
    engine = read(WEB/'engine.js')
    engine = section(engine, '  /* ---------------------------------------------------------- rewards', '  // Procedural worlds', read(SOURCE/'skyhop-local.js')+'\n')
    engine = section(engine, '  const Input = {', '  /* ------------------------------------------------------------- sound', read(SOURCE/'skyhop-input.js')+'\n')
    engine = once(engine, '    addEventListener("keydown", e => { if (e.code === "Escape") stop(); });', '')
    engine = once(engine, '"P resume   ESC menu"', '"Press P or Resume"')
    engine = once(engine, 'if (this._ac && this._ac.state === "suspended") this._ac.resume();', 'if (this._ac && ["suspended","interrupted"].includes(this._ac.state)) this._ac.resume();')
    engine = once(engine, '      this.rewind.overlay(ctx, this.W, this.H);', "      if(this.rewind.active&&!settings.reduceMotion){ctx.fillStyle='rgba(160,123,255,.12)';ctx.fillRect(0,0,this.W,this.H);}")
    engine = section(engine, '      // best-score line under', '      // reward toasts', '')
    engine = once(engine, "      if(this.roundLabel||this.assisted)text(ctx,this.roundLabel||'Assist',16,this.H-(this.roundLabel?56:24),{size:14,color:palette.amber,glow:false});", '')
    engine = once(engine, '      text(ctx, `${rewards.cores()} cores`, this.W - 16, this.H - 24, { size: 13, color: palette.lime, align: "right", glow: false });', '')
    engine = once(engine, '    ctx.font = `${bold ? "bold " : ""}${size}px Consolas, "SF Mono", ui-monospace, monospace`;', '    size=Math.max(size,12*ctx.canvas.width/(ctx.canvas.clientWidth||ctx.canvas.width));\n    ctx.font = `${bold ? "bold " : ""}${size}px Consolas, "SF Mono", ui-monospace, monospace`;')
    # Render ticks are fixed at 60 Hz: no jump-height changes on 144/165 Hz displays.
    engine = once(engine, '    current.frame(ctx, dt);\n    Input.clearPressed();', '    loop.debt=(loop.debt||0)+dt;\n    while(loop.debt>=1/60){current.frame(ctx,1/60);Input.clearPressed();loop.debt-=1/60;}')
    engine = once(engine, '    sfx.ensure();                       // unlock audio on this user gesture', '    loop.debt=0; sfx.ensure(); // unlock audio on this user gesture')
    settings = read(WEB/'settings.js').replace("'forkade-settings'", "'skyhop-settings'").replace('analytics: true', 'analytics: false')
    html = read(SOURCE/'skyhop.html').replace('/* UI_KIT */', read(WEB/'ui.css'))
    game=read(WEB/'games/skyhop.js')
    # Only the renderer's HUD is replaced by accessible CSS-sized text outside play.
    game=section(game, '      // A rewound apex can be near', '    }\n  }\n  NE.register', '')
    for marker, code in [('SETTINGS', settings), ('ENGINE', engine), ('GAME', game), ('SHELL', read(SOURCE/'skyhop.js'))]:
        html = once(html, '/* '+marker+' */', code)
    policy = "default-src 'none'; script-src " + ' '.join(sorted(hashes(html))) + "; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; media-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"
    html = once(html, '<meta charset="utf-8">', '<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+policy+'">')
    files = {'index.html':html.encode(), 'LICENSE.txt':read(ROOT/'LICENSE').encode()}
    total = sum(map(len, files.values()))
    if total > 50_000_000 or len(files)>1500:
        raise ValueError('Basic Launch limits exceeded')
    output.mkdir(parents=True, exist_ok=True)
    target=output/'crazygames-skyhop.zip'
    with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as archive:
        for name,data in sorted(files.items()):
            info=zipfile.ZipInfo(name,(2026,1,1,0,0,0));info.create_system=3;info.external_attr=0o644<<16
            archive.writestr(info,data,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
    report={'title':'Sky Hop','initialDownloadBytes':total,'totalBytes':total,'files':len(files),'zipBytes':target.stat().st_size,'indexBytes':len(files['index.html']),'sdk':False,'initialSizeRule':'Without SDK, the entire uncompressed package counts as initial download.','sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'simulationSha256':hashlib.sha256(read(WEB/'games/skyhop.js').encode()).hexdigest()}
    (output/'skyhop-manifest.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
    print(json.dumps(report))
    return files

if __name__ == '__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--output',type=pathlib.Path,default=ROOT/'portal');parser.add_argument('--target',choices=['all','collection','skyhop'],default='all');args=parser.parse_args()
    if args.target in ['all','collection']:build(args.output)
    if args.target in ['all','skyhop']:build_skyhop(args.output)
