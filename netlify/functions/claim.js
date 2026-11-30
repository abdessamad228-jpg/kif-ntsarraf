'use strict';
const core = require('./core');
const json = (s, b) => ({ statusCode: s, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(b) });

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'method' });
  let body; try { body = JSON.parse(event.body || '{}'); } catch (e) { return json(400, { error: 'bad' }); }
  if (!process.env.PI_API_KEY || !process.env.PI_WALLET_SEED) return json(503, { error: 'config' });
  const { getStore, connectLambda } = require('@netlify/blobs');
  connectLambda(event); // Lambda-compatible handler: wires up the Blobs environment
  const st = getStore('claims');
  const deps = {
    fetch: fetch,
    network: process.env.PI_NETWORK || 'testnet', // set PI_NETWORK=mainnet to hard-disable payouts
    maxClaims: parseInt(process.env.MAX_CLAIMS || '20', 10),
    store: {
      get: (k) => st.get(k, { type: 'json' }),
      set: (k, v) => st.setJSON(k, v),
      count: async () => { const l = await st.list({ prefix: 'u_' }); let n = 0; for (const b of l.blobs) { const r = await st.get(b.key, { type: 'json' }); if (r && r.status === 'completed') n++; } return n; }
    },
    makePi: () => { const PiNetwork = require('pi-backend').default || require('pi-backend'); return new PiNetwork(process.env.PI_API_KEY, process.env.PI_WALLET_SEED); }
  };
  const r = await core.claim(deps, body.accessToken);
  return json(r.status, r.body);
};
