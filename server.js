const http = require('http');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const { promisify } = require('util');
const scrypt = promisify(crypto.scrypt);
const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const USERS_FILE = path.join(ROOT, 'data', 'users.json');
const sessions = new Map();
const MIME_TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png' };

async function users() { try { return JSON.parse(await fs.readFile(USERS_FILE, 'utf8')); } catch (error) { if (error.code === 'ENOENT') return []; throw error; } }
async function saveUsers(allUsers) { await fs.mkdir(path.dirname(USERS_FILE), { recursive: true }); await fs.writeFile(USERS_FILE, JSON.stringify(allUsers, null, 2)); }
async function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) { return `${salt}:${(await scrypt(password, salt, 64)).toString('hex')}`; }
async function passwordMatches(password, storedHash) { const [salt] = storedHash.split(':'); return crypto.timingSafeEqual(Buffer.from(await hashPassword(password, salt)), Buffer.from(storedHash)); }
function sendJson(res, status, payload, cookie) { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...(cookie ? { 'Set-Cookie': cookie } : {}) }); res.end(JSON.stringify(payload)); }
function cookies(req) { return Object.fromEntries((req.headers.cookie || '').split(';').filter(Boolean).map((item) => item.trim().split('='))); }
function currentUser(req) { return sessions.get(cookies(req).bean_brew_session); }
function createSession(user) { const token = crypto.randomBytes(32).toString('hex'); sessions.set(token, { id: user.id, name: user.name, email: user.email }); return `bean_brew_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400`; }
function readJson(req) { return new Promise((resolve, reject) => { let body = ''; req.on('data', (chunk) => { body += chunk; if (body.length > 10000) req.destroy(); }); req.on('end', () => { try { resolve(JSON.parse(body || '{}')); } catch { reject(new Error('Invalid JSON')); } }); }); }

async function api(req, res, pathname) {
  if (req.method === 'POST' && pathname === '/api/register') {
    const { name, email, password } = await readJson(req);
    if (!name?.trim() || !/^\S+@\S+\.\S+$/.test(email || '') || typeof password !== 'string' || password.length < 6) return sendJson(res, 400, { error: 'Enter a name, valid email, and password of at least 6 characters.' });
    const allUsers = await users();
    if (allUsers.some((user) => user.email === email.toLowerCase())) return sendJson(res, 409, { error: 'An account with that email already exists.' });
    const user = { id: crypto.randomUUID(), name: name.trim(), email: email.toLowerCase(), passwordHash: await hashPassword(password) };
    allUsers.push(user); await saveUsers(allUsers); return sendJson(res, 201, { user: { name: user.name, email: user.email } }, createSession(user));
  }
  if (req.method === 'POST' && pathname === '/api/login') {
    const { email, password } = await readJson(req); const user = (await users()).find((item) => item.email === String(email).toLowerCase());
    if (!user || typeof password !== 'string' || !(await passwordMatches(password, user.passwordHash))) return sendJson(res, 401, { error: 'Incorrect email or password.' });
    return sendJson(res, 200, { user: { name: user.name, email: user.email } }, createSession(user));
  }
  if (req.method === 'GET' && pathname === '/api/me') { const user = currentUser(req); return user ? sendJson(res, 200, { user }) : sendJson(res, 401, { error: 'Please log in first.' }); }
  if (req.method === 'POST' && pathname === '/api/logout') { const token = cookies(req).bean_brew_session; if (token) sessions.delete(token); return sendJson(res, 200, { ok: true }, 'bean_brew_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0'); }
  sendJson(res, 404, { error: 'API endpoint not found.' });
}

async function serveStatic(res, pathname) {
  const requestedPath = pathname === '/' ? '/index.html' : pathname; const filePath = path.resolve(ROOT, `.${requestedPath}`);
  if (!filePath.startsWith(ROOT)) { res.writeHead(403); return res.end('Forbidden'); }
  try { const content = await fs.readFile(filePath); res.writeHead(200, { 'Content-Type': MIME_TYPES[path.extname(filePath)] || 'application/octet-stream' }); res.end(content); }
  catch { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Not found'); }
}

async function handler(req, res) {
  const pathname = new URL(req.url, `http://${req.headers.host || 'localhost'}`).pathname;
  try {
    if (pathname.startsWith('/api/')) await api(req, res, pathname);
    else await serveStatic(res, pathname);
  } catch (error) {
    console.error(error);
    sendJson(res, 500, { error: 'Something went wrong. Please try again.' });
  }
}

// Run a normal HTTP server locally, but export the same handler for Vercel.
if (require.main === module) {
  http.createServer(handler).listen(PORT, () => console.log(`ChronoCraft running at http://localhost:${PORT}`));
}

module.exports = handler;
