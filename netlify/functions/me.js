'use strict';
const core = require('./core');
const json = (s, b) => ({ statusCode: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(b) });
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'method' });
  let body; try { body = JSON.parse(event.body || '{}'); } catch (e) { return json(400, { error: 'bad' }); }
  const me = await core.verifyToken(fetch, body.accessToken);
  return me ? json(200, { ok: true }) : json(401, { error: 'auth' }); // uid is not returned to the client
};
