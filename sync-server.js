const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8787;
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'sync-data.json');
const TOKEN = process.env.TOKEN || '';
const BASIC_USER = process.env.BASIC_USER || '';
const BASIC_PASS = process.env.BASIC_PASS || '';

function readData() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    return { history: [], ts: Date.now() };
  }
}

function writeData(obj) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(obj, null, 2));
}

function unauthorized(res) {
  res.writeHead(401, { 'Content-Type': 'text/plain' });
  res.end('Unauthorized');
}

function checkAuth(req) {
  if (TOKEN) {
    const auth = req.headers['authorization'] || '';
    return auth === `Bearer ${TOKEN}`;
  }
  if (BASIC_USER) {
    const auth = req.headers['authorization'] || '';
    if (!auth.startsWith('Basic ')) return false;
    const raw = Buffer.from(auth.slice(6), 'base64').toString('utf8');
    const [u, p] = raw.split(':');
    return u === BASIC_USER && p === BASIC_PASS;
  }
  return true;
}

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,PUT,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  if (req.url !== '/sync') {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    return res.end('Not Found');
  }

  if (!checkAuth(req)) return unauthorized(res);

  if (req.method === 'GET') {
    const data = readData();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(data));
  }

  if (req.method === 'PUT') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        const data = JSON.parse(body || '{}');
        if (!data || !Array.isArray(data.history)) {
          res.writeHead(400, { 'Content-Type': 'text/plain' });
          return res.end('Bad Request');
        }
        writeData({ history: data.history, ts: Date.now() });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ ok: true }));
      } catch {
        res.writeHead(400, { 'Content-Type': 'text/plain' });
        return res.end('Bad Request');
      }
    });
    return;
  }

  res.writeHead(405, { 'Content-Type': 'text/plain' });
  res.end('Method Not Allowed');
});

server.listen(PORT, () => {
  console.log(`Sync server running on http://localhost:${PORT}/sync`);
});
