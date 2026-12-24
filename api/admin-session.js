'use strict';
const auth = require('../lib/admin-auth');
const security = require('../lib/security');
const {redis} = require('./leaderboard');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Content-Type', 'application/json');
  function send(status, data = {}) {
    res.statusCode = status;
    res.end(JSON.stringify(data));
  }
  if (req.method !== 'POST') return send(405);
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return send(415);
  if (req.headers.origin && !['https://' + req.headers.host, 'http://' + req.headers.host].includes(req.headers.origin))
    return send(403);
  const db = redis();
  if (!db || !process.env.OWNER_AUTH) return send(503);
  try {
    const input = await security.body(req, 2048);
    if (input.action === 'logout') {
      const key = auth.session(req);
      if (key) await db([['DEL', key]]);
      return send(200);
    }
    if (input.action !== 'login') return send(400);
    const [local, total] = await db([
      ['EVAL', security.RATE,'1','admin:login:' + security.hash(req,'login'),'600'],
      ['EVAL', security.RATE,'1','admin:login:total','600']
    ]);
    if (local > 5 || total > 30) return send(429);
    const result = await auth.issue(input, db);
    return result ? send(200, result) : send(401);
  } catch (e) { return send([400,413].includes(e.status) ? e.status : 503); }
};
