'use strict';
const crypto = require('node:crypto');
const scrypt = require('node:util').promisify(crypto.scrypt);
const TTL = 900;
const EMAIL = 'iamynoui@gmail.com';
const digest = text => crypto.createHash('sha256').update(text).digest('hex');
const sessionKey = token => 'admin:session:' + digest(token);
const revision = () => digest(process.env.OWNER_AUTH || '');
function session(req) {
  const match = /^Bearer ([A-Za-z0-9_-]{43})$/.exec(req.headers.authorization || '');
  return match && sessionKey(match[1]);
}
async function authenticated(req, redis) {
  const id = session(req);
  if (!id || !redis || !process.env.OWNER_AUTH) return false;
  const [value] = await redis([['GET', id]]);
  return value === revision();
}
async function derive(password, salt) {
  return scrypt(password, salt, 64, {N: 131072, r: 8, p: 1, maxmem: 192 * 1024 * 1024});
}
// RFC 6238, interoperable six-digit authenticator profile.
function otp(secret, step) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const h = crypto.createHmac('sha1', secret).update(counter).digest();
  return String((h.readUInt32BE(h[19] & 15) & 0x7fffffff) % 1000000).padStart(6, '0');
}
async function issue(input, redis) {
  const {salt, hash, seed} = JSON.parse(process.env.OWNER_AUTH);
  if (!/^[a-f0-9]{32}$/.test(salt) || !/^[a-f0-9]{128}$/.test(hash) ||
      !/^[a-f0-9]{40}$/.test(seed)) throw Error('Sign-in unavailable');
  if (typeof input.email !== 'string' || typeof input.password !== 'string' ||
      input.password.length > 256 || typeof input.code !== 'string' ||
      !/^[0-9]{6}$/.test(input.code)) return null;
  const valid = crypto.timingSafeEqual(await derive(input.password, salt), Buffer.from(hash,'hex'));
  if (!valid || input.email.trim().toLowerCase() !== EMAIL) return null;
  const now = Math.floor(Date.now() / 30000);
  const step = [now, now-1, now+1].find(n =>
    crypto.timingSafeEqual(Buffer.from(otp(Buffer.from(seed,'hex'), n)), Buffer.from(input.code)));
  if (step === undefined) return null;
  const [fresh] = await redis([['SET', 'admin:used:' + step, '1', 'EX', '120', 'NX']]);
  if (fresh !== 'OK') return null;
  const token = crypto.randomBytes(32).toString('base64url');
  const [saved] = await redis([['SET', sessionKey(token), revision(), 'EX', String(TTL)]]);
  if (saved !== 'OK') throw Error('Sign-in unavailable');
  return { token, expiresIn: TTL };
}
module.exports = {authenticated, session, issue, otp, derive, sessionKey, revision};
