/* Demolition Chain Levels v1. Authored, fixed-seed sites; no runtime random draws.
   One model drives animated play and the bounded offline solver. No rewards/API. */
(function(root){'use strict';
 const W=8,H=8,VERSION=1,chars={'.':0,'#':1,S:2,G:3,'r':4,'=':5},names=['Single tower','Wide tower','Gas-linked tower','Linked towers','Steel cap','Steel feet','Stepped steel','Paired steel','Fuse rail','Bent rail','Split rails','Steel and rail','Blast baffle','Twin baffles','Baffled rail','Protected gas','Shared bridge','Split support','Reinforced bridge','Connected site'];
 const rows=[
 ['........','...##...','...##...','...##...','...##...','...##...','...##...','...##...'],
 ['........','........','..####..','..####..','..####..','..####..','..####..','..####..'],
 ['........','..####..','..####..','..#G##..','..####..','..##G#..','..####..','..####..'],
 ['........','.##..##.','.##..##.','.GG..GG.','.##..##.','.##..##.','.##..##.','.##..##.'],
 ['........','..SSSS..','..####..','..####..','..####..','..####..','..####..','..####..'],
 ['........','..####..','..####..','..####..','..####..','..####..','..SSSS..','..SSSS..'],
 ['.....SS.','....###.','...####.','..#G###.','..#####.','..SS#SS.','..##G##.','..#####.'],
 ['........','.SS..SS.','.##..##.','.GG..GG.','.##..##.','.SS..SS.','.##..##.','.##..##.'],
 ['........','.....##.','.....##.','.....G#.','.rrrrr#.','.##..##.','.##..##.','.##..##.'],
 ['.##.....','.##..##.','.##..##.','.##..G#.','.##.rr#.','..rrr##.','..r..##.','..r..##.'],
 ['........','.##..SS.','.##..##.','.Gr..r#.','..r..r..','..rrrr..','..####..','..####..'],
 ['........','.##..SS.','.##..##.','.##..G#.','.rrrrr#.','.SS..##.','.##..SS.','.##..##.'],
 ['........','..####..','..####..','..#G##..','..####..','..####..','..####..','..####..'],
 ['........','.##..##.','.##..##.','.GG..GG.','.##..##.','.##..##.','.##..##.','.##..##.'],
 ['........','.....##.','.....##.','.....G#.','.rrrrr#.','.##..##.','.##..##.','.##..##.'],
 ['........','..SSSS..','..####..','..G##G..','..####..','..SSSS..','..####..','..####..'],
 ['........','.##..##.','.##..##.','.##..##.','.======.','...##...','...##...','...##...'],
 ['........','.###.##.','.###.##.','.======.','..#..#..','..#..#..','..#..#..','..#..#..'],
 ['........','.SS..SS.','.##..##.','.G#..#G.','.======.','...SS...','.rrr#...','.r.##...'],
 ['........','.SS..SS.','.##..##.','.G#..#G.','.======.','...SS...','.rrr#...','.r.##...']
 ];
 const budgets=[3,4,2,3,4,4,3,3,1,3,3,3,4,3,3,5,3,4,3,3];
 const shields={13:[27,35],14:[18,45],15:[28,36],16:[26,37],20:[26,37]};
 const discoveries={5:['Steel','Cross-marked steel takes two small hits. A gas blast breaks it in one.'],9:['Fuse rails','Hit a dotted rail. The fuse carries one blast to its far end.'],13:['Blast baffles','Striped baffles block direct blast paths. Reach around them or use a rail.'],17:['Shared supports','Double-line beams stay together. Any supported part holds up the shared bridge.']};
 const catalogue=rows.map((r,i)=>Object.freeze({id:i+1,seed:41001+i*7919,name:names[i],goal:'Lower the '+names[i].toLowerCase()+' below the line.',budget:budgets[i],rows:r,baffles:shields[i+1]||[],chapter:Math.floor(i/4),discovery:discoveries[i+1]||null}));
 function create(id,assisted=false){const l=catalogue[id-1];if(!l)throw Error('Unknown demolition level');const grid=l.rows.join('').split('').map(c=>chars[c]);for(const i of l.baffles)grid[i]=0;
  return {version:VERSION,level:id,seed:l.seed,grid,baffles:l.baffles.slice(),left:l.budget+(assisted?1:0),assisted,charges:[],queue:[],phase:'plan',tick:0,wave:0,wait:0,removed:0,events:[],focus:grid.findIndex(Boolean),shots:0};}
 const copy=s=>JSON.parse(JSON.stringify(s));
 const above=s=>s.grid.reduce((n,t,i)=>n+(t&&i<W*(H-2)?1:0),0);
 function ray(s,a,b){let x=a%W,y=a/W|0;const bx=b%W,by=b/W|0,dx=Math.abs(bx-x),dy=-Math.abs(by-y),sx=x<bx?1:-1,sy=y<by?1:-1;let e=dx+dy;
  while(x!==bx||y!==by){const e2=2*e;if(e2>=dy){e+=dy;x+=sx;}if(e2<=dx){e+=dx;y+=sy;}if(s.baffles.includes(y*W+x))return false;}return true;}
 function footprint(s,i,r=1){const out=[];for(let y=Math.max(0,(i/W|0)-r);y<=Math.min(H-1,(i/W|0)+r);y++)for(let x=Math.max(0,i%W-r);x<=Math.min(W-1,i%W+r);x++){const j=y*W+x;if(ray(s,i,j))out.push(j);}return out;}
 function rail(s,start){const seen=new Set([start]),q=[[start,0]];let far=start,dist=0;
  for(let n=0;n<q.length;n++){const [i,d]=q[n];if(d>dist||d===dist&&i>far){far=i;dist=d;}for(const j of [i-W,i+W,i%W?i-1:-1,i%W<W-1?i+1:-1])if(j>=0&&j<W*H&&s.grid[j]===4&&!seen.has(j)){seen.add(j);q.push([j,d+1]);}}
  for(const i of seen){s.grid[i]=0;s.removed++;}s.events.push({kind:'rail',cells:[...seen],i:start,to:far});s.queue.push({i:far,r:1,at:s.wave+1});}
 function blast(s,i,r){s.events.push({kind:'blast',i,r,wave:s.wave});for(const j of footprint(s,i,r)){const t=s.grid[j];if(!t)continue;
  if(t===2&&r===1){s.grid[j]=1;s.events.push({kind:'steel',i:j});continue;}
  if(t===4){rail(s,j);continue;}s.grid[j]=0;s.removed++;s.events.push({kind:'break',i:j,t});if(t===3)s.queue.push({i:j,r:2,at:s.wave+1});}
 }
 function fall(s){let moved=false;const handled=new Set();for(let y=H-2;y>=0;y--)for(let x=0;x<W;x++){const i=y*W+x,t=s.grid[i];if(!t||handled.has(i))continue;
  if(t===5){let a=x,b=x;while(a>0&&s.grid[y*W+a-1]===5)a--;while(b<W-1&&s.grid[y*W+b+1]===5)b++;const cells=[];for(let k=a;k<=b;k++){cells.push(y*W+k);handled.add(y*W+k);}if(cells.every(j=>!s.grid[j+W]&&!s.baffles.includes(j+W))){for(const j of cells){s.grid[j+W]=5;s.grid[j]=0;}moved=true;s.events.push({kind:'fall',cells});}}
  else if(!s.grid[i+W]&&!s.baffles.includes(i+W)){s.grid[i+W]=t;s.grid[i]=0;moved=true;s.events.push({kind:'fall',cells:[i]});}}
  return moved;}
 function select(s,i){if(s.phase!=='plan'||!Number.isInteger(i)||i<0||i>=64||!s.grid[i]||s.baffles.includes(i))return false;const at=s.charges.indexOf(i);s.focus=i;
  if(at>=0){s.charges.splice(at,1);s.left++;return true;}if(!s.left)return false;s.charges.push(i);s.left--;return true;}
 function fire(s){if(s.phase!=='plan'||!s.charges.length)return false;s.queue=s.charges.map(i=>({i,r:1,at:0}));s.charges=[];s.phase='blast';s.wait=0;s.wave=0;s.shots++;return true;}
 function step(s){s.events=[];if(!['blast','fall'].includes(s.phase))return;s.tick++;if(s.wait-->0)return;
  if(s.phase==='blast'){const now=s.queue.filter(q=>q.at<=s.wave);s.queue=s.queue.filter(q=>q.at>s.wave);for(const q of now)blast(s,q.i,q.r);s.wave++;s.wait=8;if(!s.queue.length){s.phase='fall';s.wait=2;}}
  else {const moved=fall(s);s.wait=3;if(!moved){s.phase=above(s)===0?'clear':s.left?'plan':'fail';s.events.push({kind:s.phase});}}
 }
 function settle(s){let guard=0;while(['blast','fall'].includes(s.phase)&&guard++<1000)step(s);if(guard>=1000)throw Error('Unbounded demolition simulation');return s;}
 // Preview triggered gas before gravity, using the same baffle/rail rules as play.
 function gasFootprint(s,i){const v=copy(s);v.queue=[{i,r:1,at:0}];v.events=[];while(v.queue.length){const q=v.queue.shift();blast(v,q.i,q.r);}return [...new Set(v.events.filter(e=>e.kind==='blast'&&e.r===2).flatMap(e=>footprint(s,e.i,2)))];}
 const api={VERSION,W,H,catalogue,discoveries,create,copy,above,ray,footprint,gasFootprint,select,fire,step,settle};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ForkadeDemoLevels=api;
})(typeof globalThis!=='undefined'?globalThis:this);
