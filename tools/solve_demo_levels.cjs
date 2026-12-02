// Bounded deterministic beam search. No guessed/fallback wins: unresolved sites fail.
const M=require('../web/games/demo-levels.js');
function solve(id,{limit=30000,width=160}={}){const start=M.create(id),seen=new Set();let layer=[{state:start,route:[]}],nodes=0;
 for(let depth=0;depth<start.left;depth++){const next=[];for(const parent of layer)for(let i=0;i<64;i++){if(!parent.state.grid[i])continue;const s=M.copy(parent.state);M.select(s,i);M.fire(s);M.settle(s);nodes++;const route=[...parent.route,i];if(s.phase==='clear')return {id,seed:start.seed,route,nodes,remaining:s.left};if(nodes>=limit)return null;if(s.phase==='fail')continue;
  const key=s.grid.join('')+':'+s.left;if(seen.has(key))continue;seen.add(key);next.push({state:s,route,value:M.above(s)*100+s.grid.filter(Boolean).length*2-s.left});}
  layer=next.sort((a,b)=>a.value-b.value||a.route.join(',').localeCompare(b.route.join(','))).slice(0,width);if(!layer.length)break;
 }return null;}
module.exports={solve};
if(require.main===module){const proofs=M.catalogue.map(l=>{const proof=solve(l.id);if(!proof)throw Error('Unproven level '+l.id);return proof;});console.log(JSON.stringify(proofs,null,2));}
