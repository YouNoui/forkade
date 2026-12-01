const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const digest=b=>crypto.createHash('sha256').update(b).digest('hex'),python=process.platform==='win32'?'python':'python3';
const tree=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?tree(path.join(dir,e.name)):[path.join(dir,e.name)]);
test('Sky Hop package is isolated, reproducible, self-contained and preserves canonical gameplay',()=>{
 const before=new Map(tree('web').map(f=>[f,digest(fs.readFileSync(f))])),collection=digest(fs.readFileSync('portal/crazygames.zip')),out=fs.mkdtempSync(path.join(os.tmpdir(),'skyhop-build-'));
 try{const build=()=>execFileSync(python,['tools/build_portal.py','--target','skyhop','--output',out]);build();const zip=path.join(out,'crazygames-skyhop.zip'),first=digest(fs.readFileSync(zip));build();assert.equal(digest(fs.readFileSync(zip)),first);
  const report=JSON.parse(fs.readFileSync(path.join(out,'skyhop-manifest.json')));assert.equal(report.title,'Sky Hop');assert.equal(report.files,2);assert.ok(report.totalBytes<=20e6);assert.equal(report.totalBytes,report.initialDownloadBytes);
  const html=execFileSync(python,['-c','import zipfile,sys;sys.stdout.buffer.write(zipfile.ZipFile(sys.argv[1]).read("index.html"))',zip],{encoding:'utf8',maxBuffer:2e6});
  assert.match(html,/<title>Sky Hop<\/title>/);assert.match(html,/connect-src 'none'/);const canonical=fs.readFileSync('web/games/skyhop.js','utf8').replace(/\r\n/g,'\n');assert.ok(html.includes(canonical.slice(0,canonical.indexOf('      // A rewound apex can be near'))),'simulation and scene rendering remain canonical; only HUD changes');
  const game=html.match(/<script>(\/\* GAME 1[\s\S]*?)<\/script>/)[1];assert.equal(require('./skyhop-time-gaps.cjs').classic(game),'fef97408ed3c07a1a208633e16a2b630afb9b002f17bc37f65ac54c9fc117729','shipped portal classic parity');
  assert.doesNotMatch(html,/<(?:script|link)[^>]+(?:src|href)="https?:|fetch\(|XMLHttpRequest|WebSocket|sendBeacon|serviceWorker|requestFullscreen|e\.code === "Escape"/);
  assert.deepEqual(require('../tools/scan_client.cjs').scan(html),[]);
  assert.equal(digest(fs.readFileSync('portal/crazygames.zip')),collection);assert.deepEqual(new Map(tree('web').map(f=>[f,digest(fs.readFileSync(f))])),before);
  const shipped=JSON.parse(fs.readFileSync('portal/skyhop-manifest.json'));assert.equal(shipped.sha256,digest(fs.readFileSync('portal/crazygames-skyhop.zip')));assert.equal(shipped.totalBytes,report.totalBytes);assert.equal(shipped.simulationSha256,report.simulationSha256);
 }finally{fs.rmSync(out,{recursive:true,force:true});}
});
