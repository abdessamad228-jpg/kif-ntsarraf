'use strict';
// Pure logic, dependencies injected so it can be tested with a mocked Pi API.
// Secrets (PI_API_KEY, PI_WALLET_SEED) are read from environment variables ONLY, by the function wrappers.
const API = 'https://api.minepi.com';
const AMOUNT = 0.01;

async function verifyToken(fetchFn, accessToken) {
  if (typeof accessToken !== 'string' || accessToken.length < 10 || accessToken.length > 4096) return null;
  const r = await fetchFn(API + '/v2/me', { headers: { Authorization: 'Bearer ' + accessToken } });
  if (!r.ok) return null;
  const j = await r.json();
  return j && j.uid ? { uid: j.uid } : null;
}

// Safe error summary: never includes request config/headers (which hold the API key).
function safeDetail(e) {
  const d = { message: String((e && e.message) || e).slice(0, 300) };
  if (e && e.response) { d.httpStatus = e.response.status; try { d.data = JSON.parse(JSON.stringify(e.response.data)); } catch (x) { d.data = String(e.response.data).slice(0, 300); } }
  return d;
}

// deps: { fetch, store:{get,set,count}, makePi:()=>PiNetwork, network, maxClaims }
async function claim(deps, accessToken) {
  if (deps.network !== 'testnet') return { status: 403, body: { error: 'disabled' } };
  const me = await verifyToken(deps.fetch, accessToken);
  if (!me) return { status: 401, body: { error: 'auth' } };
  const key = 'u_' + me.uid;
  let rec = await deps.store.get(key);
  if (rec && rec.status === 'completed') {
    return { status: 200, body: { already: true, txid: rec.txid, paidTotal: await deps.store.count() } };
  }
  if (!rec) {
    if ((await deps.store.count()) >= deps.maxClaims) return { status: 429, body: { error: 'limit' } };
    rec = { status: 'new', uid: me.uid, amount: AMOUNT };
  }
  try {
    const pi = deps.makePi();
    if (!rec.paymentId) {
      rec.paymentId = await pi.createPayment({
        amount: AMOUNT, memo: 'Kif Natsarraf testnet thank you',
        metadata: { kind: 'testnet-claim' }, uid: me.uid });
      rec.status = 'created'; await deps.store.set(key, rec); // store paymentId BEFORE submitting: no double pay
    }
    if (!rec.txid) {
      rec.txid = await pi.submitPayment(rec.paymentId);
      rec.status = 'submitted'; await deps.store.set(key, rec);
    }
    await pi.completePayment(rec.paymentId, rec.txid);
    rec.status = 'completed'; await deps.store.set(key, rec);
    return { status: 200, body: { ok: true, txid: rec.txid, paidTotal: await deps.store.count() } };
  } catch (e) {
    // Never leak internals. Record stays so a retry resumes instead of paying twice.
    const detail = safeDetail(e);
    console.error('claim failed', JSON.stringify(detail));
    const body = { error: 'payment', code: e && e.code ? String(e.code) : 'unknown' };
    return { status: 502, body };
  }
}

// Called from the SDK's onIncompletePaymentFound (U2A payments). Finishes or cancels it with the server API key.
async function incomplete(deps, accessToken, payment) {
  const me = await verifyToken(deps.fetch, accessToken);
  if (!me) return { status: 401, body: { error: 'auth' } };
  if (!payment || typeof payment.identifier !== 'string') return { status: 400, body: { error: 'bad' } };
  const id = encodeURIComponent(payment.identifier);
  const h = { Authorization: 'Key ' + deps.apiKey, 'Content-Type': 'application/json' };
  const g = await deps.fetch(API + '/v2/payments/' + id, { headers: h });
  if (!g.ok) return { status: 502, body: { error: 'lookup' } };
  const p = await g.json();
  if (p.user_uid !== me.uid) return { status: 403, body: { error: 'owner' } }; // only the payer's own payment
  const txid = p.transaction && p.transaction.txid;
  const url = API + '/v2/payments/' + id + (txid ? '/complete' : '/cancel');
  const r = await deps.fetch(url, { method: 'POST', headers: h, body: JSON.stringify(txid ? { txid } : {}) });
  return { status: r.ok ? 200 : 502, body: { ok: r.ok } };
}

module.exports = { claim, incomplete, verifyToken, AMOUNT };
