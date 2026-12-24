const {test}=require('node:test');
const assert=require('node:assert/strict');
const {Redis,request}=require('./redis.cjs');
const fixture=require('./owner-fixture.cjs');
const session=require('../api/admin-session');
const security=require('../lib/security');
const auth=require('../lib/admin-auth');
test('authenticator profile matches the last six digits of the RFC 6238 example',()=>{
  assert.equal(auth.otp(Buffer.from('12345678901234567890'),1),'287082');
});
test('owner requires both factors, replay is rejected and logout revokes the session',async()=>{
 const db=new Redis(),restore=db.install();
 const login=(body,headers={})=>request(session,'POST',body,'/api/admin-session',{'content-type':'application/json',...headers});
 const check=headers=>security.owner({headers},require('../api/leaderboard').redis());
 try{
  fixture.configure();
  const input=fixture.credentials();
  assert.equal(await check({'x-stats-key':'retired'}),401);
  assert.equal((await login({...input,email:'other@example.test'})).status,401);
  assert.equal((await login({...input,password:'wrong'})).status,401);
  assert.equal((await login({...input,code:''})).status,401);
  const res=await login(input);
  assert.equal(res.status,200);
  const headers={authorization:'Bearer '+res.body.token};
  assert.equal(await check(headers),200);
  assert.equal((await login(input)).status,401);
  assert.equal((await login(input)).status,429);
  assert.equal((await login({action:'logout'},headers)).status,200);
  assert.equal(await check(headers),401);
  const valid=db.ownerHeaders();
  assert.equal(await check(valid),200);
  delete process.env.OWNER_AUTH;
  assert.equal(await check(valid),401);
  assert.equal((await login(input)).status,503);
 } finally {restore();}
});
