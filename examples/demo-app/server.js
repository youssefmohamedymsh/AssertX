// AssertX demo app: a tiny money-transfer site for trying the Implementer.
// No dependencies. Run: node examples/demo-app/server.js  (then open http://localhost:4010)
// Test data only. It is not a real bank and keeps everything in memory.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.DEMO_PORT || 4010);
const USERNAME = 'customer.a';
const PASSWORD = process.env.DEMO_PASSWORD || 'demo-pass'; // demo-only default, see README
const VALID_OTP = '123456';
const EXPIRED_OTP = '999999'; // simulates an OTP older than 3 minutes
const SINGLE_LIMIT = 50000;
const DAILY_LIMIT = 100000;
const FEE = 5;

let state;
function reset() {
  // Sign-ins survive a reset so test suites can sign in once per run.
  const tokens = state ? state.tokens : new Set();
  state = {
    tokens,
    accounts: [
      { id: 'ACC-CUR-001', name: 'Current account', type: 'CURRENT', status: 'ACTIVE', owner: USERNAME, balance: 200000 },
      { id: 'ACC-SAV-002', name: 'Savings account', type: 'SAVINGS', status: 'ACTIVE', owner: USERNAME, balance: 30000 },
      { id: 'ACC-CUR-009', name: 'Old current account', type: 'CURRENT', status: 'CLOSED', owner: USERNAME, balance: 900 },
      { id: 'ACC-CUR-777', name: 'Someone else', type: 'CURRENT', status: 'ACTIVE', owner: 'customer.b', balance: 5000 },
    ],
    beneficiaries: [
      { id: 'BEN-01', name: 'Mona Adel', iban: 'EG380019000500000000263180002' },
      { id: 'BEN-02', name: 'Karim Fawzy', iban: 'EG800002000156789012345180002' },
    ],
    dailyTotal: 0,
    transfers: [],
    idempotency: new Map(),
  };
}
reset();

const mask = (iban) => iban.slice(0, 4) + ' **** **** ' + iban.slice(-4);
const money = (n) => Math.round(n * 100) / 100;

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}
function readJson(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c) => (data += c));
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : {}); } catch { resolve(null); }
    });
  });
}
function authed(req) {
  const h = req.headers.authorization || '';
  return h.startsWith('Bearer ') && state.tokens.has(h.slice(7));
}

// Shared rule checks for preview and create. Returns { status, body } on failure.
function check(body) {
  const { sourceAccountId, beneficiaryId, amount, currency } = body;
  if (typeof amount !== 'number' || !Number.isFinite(amount)) return { status: 400, body: { code: 'VALIDATION', message: 'Amount is required' } };
  if (amount <= 0) return { status: 400, body: { code: 'VALIDATION', message: 'Amount must be greater than 0' } };
  if (Math.round(amount * 100) !== amount * 100) return { status: 400, body: { code: 'VALIDATION', message: 'Amount can have at most 2 decimal places' } };
  if (currency !== 'EGP') return { status: 400, body: { code: 'VALIDATION', message: 'Currency must be EGP' } };
  const acc = state.accounts.find((a) => a.id === sourceAccountId);
  if (!acc || acc.owner !== USERNAME) return { status: 403, body: { code: 'FORBIDDEN', message: 'Account does not belong to the customer' } };
  if (acc.status !== 'ACTIVE') return { status: 422, body: { code: 'ACCOUNT_INACTIVE', message: 'Source account is not active' } };
  const ben = state.beneficiaries.find((b) => b.id === beneficiaryId);
  if (!ben) return { status: 400, body: { code: 'VALIDATION', message: 'Unknown beneficiary' } };
  // Planted bug for the Implementer test: the story allows exactly 50,000, this rejects it.
  if (amount >= SINGLE_LIMIT) return { status: 422, body: { code: 'SINGLE_LIMIT', message: 'Amount exceeds the single transfer limit of 50,000 EGP' } };
  if (state.dailyTotal + amount > DAILY_LIMIT) return { status: 422, body: { code: 'DAILY_LIMIT', message: 'Amount exceeds your daily limit of 100,000 EGP' } };
  if (amount + FEE > acc.balance) return { status: 422, body: { code: 'INSUFFICIENT_BALANCE', message: 'Amount exceeds the available balance' } };
  return { acc, ben };
}

async function api(req, res, url) {
  if (req.method === 'POST' && url.pathname === '/api/test/reset') { reset(); return send(res, 200, { ok: true }); }
  if (req.method === 'POST' && url.pathname === '/api/login') {
    const b = await readJson(req);
    if (!b || b.username !== USERNAME || b.password !== PASSWORD) return send(res, 401, { code: 'UNAUTHORIZED', message: 'Wrong username or password' });
    const token = crypto.randomUUID();
    state.tokens.add(token);
    return send(res, 200, { token });
  }
  if (!authed(req)) return send(res, 401, { code: 'UNAUTHORIZED', message: 'Missing or invalid token' });

  if (req.method === 'GET' && url.pathname === '/api/v1/accounts') {
    return send(res, 200, state.accounts
      .filter((a) => a.owner === USERNAME && a.status === 'ACTIVE')
      .map(({ id, name, type, balance }) => ({ id, name, type, availableBalance: balance })));
  }
  if (req.method === 'GET' && url.pathname === '/api/v1/beneficiaries') {
    return send(res, 200, state.beneficiaries.map((b) => ({ id: b.id, name: b.name, maskedIban: mask(b.iban) })));
  }
  if (req.method === 'POST' && url.pathname === '/api/v1/transfers/preview') {
    const b = await readJson(req);
    if (!b) return send(res, 400, { code: 'VALIDATION', message: 'Body must be JSON' });
    const r = check(b);
    if (r.status) return send(res, r.status, r.body);
    return send(res, 200, {
      sourceAccount: r.acc.name + ' (' + r.acc.id + ')', beneficiaryName: r.ben.name, maskedIban: mask(r.ben.iban),
      amount: money(b.amount), fee: FEE, totalDebit: money(b.amount + FEE),
    });
  }
  if (req.method === 'POST' && url.pathname === '/api/v1/transfers') {
    const key = req.headers['idempotency-key'];
    if (!key) return send(res, 400, { code: 'VALIDATION', message: 'Idempotency-Key header is required' });
    const b = await readJson(req);
    if (!b) return send(res, 400, { code: 'VALIDATION', message: 'Body must be JSON' });
    const raw = JSON.stringify(b);
    if (state.idempotency.has(key)) {
      const prev = state.idempotency.get(key);
      if (prev.raw !== raw) return send(res, 409, { code: 'DUPLICATE_KEY', message: 'Idempotency-Key was used with a different body' });
      return send(res, 201, prev.response);
    }
    if (typeof b.otp !== 'string' || !/^[0-9]{6}$/.test(b.otp)) return send(res, 400, { code: 'VALIDATION', message: 'OTP must be 6 digits' });
    const r = check(b);
    if (r.status) return send(res, r.status, r.body);
    if (b.otp === EXPIRED_OTP) return send(res, 422, { code: 'OTP_EXPIRED', message: 'The one-time password has expired' });
    if (b.otp !== VALID_OTP) return send(res, 422, { code: 'OTP_WRONG', message: 'The one-time password is wrong' });
    r.acc.balance = money(r.acc.balance - b.amount - FEE);
    state.dailyTotal = money(state.dailyTotal + b.amount);
    const response = {
      transferId: 'TRF-' + (state.transfers.length + 1).toString().padStart(5, '0'),
      reference: 'REF' + crypto.randomBytes(4).toString('hex').toUpperCase(),
      status: 'COMPLETED', availableBalance: r.acc.balance,
    };
    state.transfers.push(response);
    state.idempotency.set(key, { raw, response });
    return send(res, 201, response);
  }
  return send(res, 404, { code: 'NOT_FOUND', message: 'Not found' });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname.startsWith('/api/')) return api(req, res, url);
  if (url.pathname === '/' || url.pathname === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(fs.readFileSync(path.join(__dirname, 'index.html')));
  }
  res.writeHead(404); res.end('Not found');
});
server.listen(PORT, () => console.log('AssertX demo app on http://localhost:' + PORT));
