'use strict';
const core = require('./core');
const json = (s, b) => ({ statusCode: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(b) });
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'method' });
  let body; try { body = JSON.parse(event.body || '{}'); } catch (e) { return json(400, { error: 'bad' }); }
  if (!process.env.PI_API_KEY) return json(503, { error: 'config' });
  const r = await core.incomplete({ fetch: fetch, apiKey: process.env.PI_API_KEY }, body.accessToken, body.payment);
  return json(r.status, r.body);
};
