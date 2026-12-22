const {Redis,request}=require('./redis.cjs');
const stats=require('../api/stats'),daily=require('../web/daily');
async function seed(){
 const db=new Redis(),restore=db.install();
 process.env.STATS_KEY='fixture-owner';
 delete process.env.VERCEL_ENV;
 try{
  for(let i=0;i<1002;i++)db.run(['ZADD','lb:swarm:all',String(i),'device-'+i]);
  db.run(['ZADD','lb:skyhop:all','7','device-1']);
  db.run(['ZREM','lb:swarm:all','device-0']);
  db.run(['HSET','lb:names','unranked-fixture','fixture']);
  db.run(['HSET','lb:reported','device-1','swarm|fixture']);
  for(let i=0;i<31;i++)db.run(['INCR','st:'+daily.date(Date.now()-i*86400000)+':visits']);
  const result=await request(stats,'GET',{},'/api/stats?overview=1&days=7',{'x-stats-key':'fixture-owner'});
  return result;
 }finally{restore()}
}
const test=require("node:test"),assert=require("node:assert/strict");
const reading=seed();
test("distinct ranked devices across boards, no identities or orphan names",async()=>{
 const {status,body}=await reading;assert.equal(status,200);
 assert.equal(body.rankedPlayers,1001);
 assert.doesNotMatch(JSON.stringify(body),/device-|fixture/);
});
test("one waiting nickname",async()=>assert.equal((await reading).body.counts.reports,1));
test("only retained board bests",async()=>assert.equal((await reading).body.counts.games.find(g=>g.game==='swarm').bests,1001));
for(const [i,n] of [1,7,30].entries())test(n+" Singapore days",async()=>assert.equal((await reading).body.counts.visits[i],n));
test("display filter does not shorten fixed windows",async()=>assert.equal((await reading).body.period.visits,7));
