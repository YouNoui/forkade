const crypto = require('node:crypto');
const auth = require('../lib/admin-auth');
const seed = crypto.randomBytes(20), salt = crypto.randomBytes(16).toString('hex');
const password = crypto.randomBytes(24).toString('hex');
const email = 'iamynoui@gmail.com';
function configure(){
  const hash=crypto.scryptSync(password,salt,64,{N:131072,r:8,p:1,maxmem:192*1024*1024}).toString('hex');
  process.env.OWNER_AUTH=JSON.stringify({seed:seed.toString('hex'),salt,hash});
}
function credentials(offset=0){
  return {action:'login',email,password,code:auth.otp(seed,Math.floor(Date.now()/30000)+offset)};
}
async function fill(page,offset=0){
  const fields=credentials(offset);
  await page.locator('#email').fill(fields.email);
  await page.locator('#key').fill(fields.password);
  await page.locator('#otp').fill(fields.code);
}
module.exports={configure,credentials,fill};
