'use strict';
const assert = require('assert');
const core = require('../netlify/functions/core');
function mk(opts) {
  opts = opts || {};
  const db = {}; const calls = [];
  const pi = { createPayment: async (a) => { calls.push('create'); assert.strictEqual(a.amount, 0.01); if (opts.failSubmit === 'create') throw Object.assign(new Error('x'), { code: 'boom' }); return 'pay1'; },
    submitPayment: async () => { calls.push('submit'); if (opts.failSubmit === true) { opts.failSubmit = false; throw Object.assign(new Error('x'), { code: 'submit_fail' }); } return 'tx1'; },
    completePayment: async () => { calls.push('complete'); } };
  const fetchFn = async (url, init) => {
    if (url.endsWith('/v2/me')) return init.headers.Authorization === 'Bearer goodtoken-1234567890' ? { ok: true, json: async () => ({ uid: 'U1' }) } : { ok: false };
    if (url.includes('/v2/payments/')) { calls.push(url.split('/v2/payments/')[1] + ':' + ((init && init.method) || 'GET')); return { ok: true, json: async () => ({ user_uid: opts.owner || 'U1', transaction: opts.tx ? { txid: 'T' } : null }) }; }
    throw new Error('unexpected ' + url);
  };
  const deps = { fetch: fetchFn, network: opts.network || 'testnet', maxClaims: opts.max === undefined ? 20 : opts.max, makePi: () => pi, apiKey: 'k',
    store: { get: async (k) => db[k] && JSON.parse(JSON.stringify(db[k])), set: async (k, v) => { db[k] = JSON.parse(JSON.stringify(v)); }, count: async () => Object.values(db).filter(r => r.status === 'completed').length } };
  return { deps, calls, db };
}
(async () => {
  let t = mk(); let r = await core.claim(t.deps, 'goodtoken-1234567890');
  assert.strictEqual(r.status, 200); assert.deepStrictEqual(t.calls, ['create', 'submit', 'complete']); assert.strictEqual(r.body.paidTotal, 1);
  r = await core.claim(t.deps, 'goodtoken-1234567890'); assert.strictEqual(r.body.already, true); assert.strictEqual(t.calls.length, 3); // no double pay
  t = mk(); r = await core.claim(t.deps, 'bad'); assert.strictEqual(r.status, 401); assert.strictEqual(t.calls.length, 0);
  t = mk({ network: 'mainnet' }); r = await core.claim(t.deps, 'goodtoken-1234567890'); assert.strictEqual(r.status, 403); assert.strictEqual(t.calls.length, 0);
  t = mk({ failSubmit: true }); r = await core.claim(t.deps, 'goodtoken-1234567890'); assert.strictEqual(r.status, 502);
  r = await core.claim(t.deps, 'goodtoken-1234567890'); assert.strictEqual(r.status, 200); // resume: only one create
  assert.strictEqual(t.calls.filter(c => c === 'create').length, 1);
  t = mk({ max: 0 }); r = await core.claim(t.deps, 'goodtoken-1234567890'); assert.strictEqual(r.status, 429);
  t = mk({ tx: true }); r = await core.incomplete(t.deps, 'goodtoken-1234567890', { identifier: 'abc' }); assert.strictEqual(r.status, 200); assert.ok(t.calls[0].startsWith('abc:GET') && t.calls[1] === 'abc/complete:POST');
  t = mk(); r = await core.incomplete(t.deps, 'goodtoken-1234567890', { identifier: 'abc' }); assert.ok(t.calls[1] === 'abc/cancel:POST');
  t = mk({ owner: 'OTHER' }); r = await core.incomplete(t.deps, 'goodtoken-1234567890', { identifier: 'abc' }); assert.strictEqual(r.status, 403); assert.strictEqual(t.calls.length, 1);
  console.log('all tests passed');
})().catch(e => { console.error(e); process.exit(1); });
