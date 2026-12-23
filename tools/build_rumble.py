"""Build the offline Phase 1 beta from our code and the unchanged licensed THREE bundle."""
from pathlib import Path
from build_ui import game_ui
import re
r=Path(__file__).resolve().parents[1]
p=r/'web/games3d'
three=next(s for s in re.findall(r'<script[^>]*>([\s\S]*?)</script>',(p/'echo3d.html').read_text(encoding='utf-8')) if 'THREE' in s and len(s)>100000)
scripts=[three]+[(p/f).read_text(encoding='utf-8') for f in ['vendor/rumble-loaders.js','../rumble-rules.js','../rumble-v2-rules.js','rumble-core.js','rumble-v2-core.js','../rumble-replay.js','../rumble-v2-replay.js','rumble-art.js','../rumble-road.js','rumble-v2-ui.js','rumble-toys.js','rumble-online.js','rumble-coop.js','rumble-lesson.js','rumble-clarity.js','rumble.js']]
doc=(p/'rumble-shell.html').read_text(encoding='utf-8').replace('<!-- BUNDLED_SCRIPTS -->',''.join('<script>'+s+'</script>' for s in scripts))
(p/'rumble.html').write_text(game_ui(doc,'rumble.','hero.','cosmetic.','arena.','combat.','lesson.','ghost.','locker.','ranks.','assist.','picker.close','play.arcade','fair.friend','menu.claim','hud.pending','hud.posted','hud.scoreOnly','campaign.how','campaign.effects'),encoding='utf-8')
print('Built ECHO RUMBLE beta with licensed offline THREE')
