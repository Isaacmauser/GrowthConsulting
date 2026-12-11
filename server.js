#!/usr/bin/env node
/* Expansion Guide — small Node server (no dependencies, Node 18+).
   Serves the website from ./public and proxies the coach chat to the Claude API,
   so the API key stays on the server. Without a key, the site runs in guide-search mode. */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');

// ---------- config (.env is optional) ----------
(function loadEnv() {
  const f = path.join(__dirname, '.env');
  if (!fs.existsSync(f)) return;
  for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (!m || line.trim().startsWith('#')) continue;
    let v = m[2];
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    if (process.env[m[1]] === undefined) process.env[m[1]] = v;
  }
})();
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const API_KEY = process.env.ANTHROPIC_API_KEY || '';
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';
const API_VERSION = process.env.ANTHROPIC_VERSION || '2026-10-21';
const BASE_URL = (process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com').replace(/\/$/, '');
const RATE_LIMIT = Number(process.env.CHAT_RATE_LIMIT) || 30; // requests per IP per 10 minutes
const PUBLIC = path.join(__dirname, 'public');

const CO = require('./public/js/coach.js');

// ---------- static files ----------
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.csv': 'text/csv; charset=utf-8', '.woff2': 'font/woff2' };
function serveStatic(req, res) {
  let urlPath;
  try { urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch (e) { return send(res, 400, 'Bad request'); }
  if (urlPath.endsWith('/')) urlPath += 'index.html';
  const file = path.normalize(path.join(PUBLIC, urlPath));
  if (!file.startsWith(PUBLIC + path.sep) && file !== PUBLIC) return send(res, 403, 'Forbidden');
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) {
      if (path.extname(urlPath) === '') return serveFile(path.join(PUBLIC, 'index.html'), res);
      return send(res, 404, 'Not found');
    }
    serveFile(file, res);
  });
}
function serveFile(file, res) {
  const ext = path.extname(file).toLowerCase();
  res.writeHead(200, Object.assign(securityHeaders(), { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': 'no-cache' }));
  fs.createReadStream(file).on('error', () => res.end()).pipe(res);
}
function securityHeaders() {
  return { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN' };
}
function send(res, code, body, type) {
  res.writeHead(code, Object.assign(securityHeaders(), { 'Content-Type': type || 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }));
  res.end(body);
}
const json = (res, code, obj) => send(res, code, JSON.stringify(obj), 'application/json; charset=utf-8');

// ---------- helpers ----------
const hits = new Map();
function limited(ip) {
  const now = Date.now(), win = 10 * 60 * 1000;
  const arr = (hits.get(ip) || []).filter(t => now - t < win);
  arr.push(now); hits.set(ip, arr);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.length || now - v[v.length - 1] > win) hits.delete(k);
  return arr.length > RATE_LIMIT;
}
function readBody(req, max) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > max) { reject(Object.assign(new Error('too_large'), { code: 413 })); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}
// JSON from the browser: drop keys that could reach object prototypes.
const safeParse = (s) => JSON.parse(s, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);

function cleanMessages(list) {
  const out = [];
  (Array.isArray(list) ? list : []).slice(-20).forEach(m => {
    if (!m || (m.role !== 'user' && m.role !== 'assistant')) return;
    const content = String(m.content || '').slice(0, 4000).trim();
    if (!content) return;
    const last = out[out.length - 1];
    if (last && last.role === m.role) last.content += '\n\n' + content; else out.push({ role: m.role, content });
  });
  while (out.length && out[0].role !== 'user') out.shift();
  if (!out.length || out[out.length - 1].role !== 'user') return null;
  return out;
}

async function callClaude(body) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 60000);
  try {
    const res = await fetch(BASE_URL + '/v1/messages', {
      method: 'POST', signal: ctl.signal,
      headers: { 'content-type': 'application/json', 'x-api-key': API_KEY, 'anthropic-version': API_VERSION },
      body: JSON.stringify(body)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { const e = new Error((data.error && data.error.message) || ('HTTP ' + res.status)); e.status = res.status; throw e; }
    return data;
  } finally { clearTimeout(timer); }
}

async function chat(req, res) {
  if (!API_KEY) return json(res, 503, { error: 'ai_unavailable', message: 'Live AI is not configured on this server. The site will use guide-search mode.' });
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || 'unknown';
  if (limited(ip)) return json(res, 429, { error: 'rate_limited', message: 'Too many questions in a short time. Try again in a few minutes.' });
  let payload;
  try { payload = safeParse(await readBody(req, 120 * 1024)); }
  catch (e) { return json(res, e.code === 413 ? 413 : 400, { error: e.code === 413 ? 'too_large' : 'bad_json' }); }
  const messages = cleanMessages(payload && payload.messages);
  if (!messages) return json(res, 400, { error: 'bad_messages', message: 'Send at least one user message.' });
  let contextStr;
  try { contextStr = CO.contextText(payload.context && typeof payload.context === 'object' ? payload.context : {}); }
  catch (e) { contextStr = '{}'; }
  if (contextStr.length > 60000) contextStr = contextStr.slice(0, 60000);
  const system = CO.RULES + '\n\nThe owner’s shared data (numbers they chose to share, plus the page they are on):\n<context>\n' + contextStr + '\n</context>';
  const tools = CO.TOOLS.map(t => ({ name: t.name, description: t.description, input_schema: t.input_schema }));
  const rec = { calcs: [], proposals: [], links: [] };
  const convo = messages.slice();
  let text = '';
  try {
    for (let round = 0; round < 6; round++) {
      const data = await callClaude({ model: MODEL, max_tokens: 1000, system, tools, messages: convo });
      const blocks = Array.isArray(data.content) ? data.content : [];
      const uses = blocks.filter(b => b.type === 'tool_use');
      const said = blocks.filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
      if (data.stop_reason === 'tool_use' && uses.length && round < 5) {
        convo.push({ role: 'assistant', content: blocks });
        convo.push({
          role: 'user',
          content: uses.map(u => {
            try { return { type: 'tool_result', tool_use_id: u.id, content: JSON.stringify(CO.runTool(u.name, u.input, rec)) }; }
            catch (err) { return { type: 'tool_result', tool_use_id: u.id, content: 'Error: ' + err.message, is_error: true }; }
          })
        });
        continue;
      }
      text = said;
      break;
    }
  } catch (e) {
    console.error('[chat] upstream error:', e.status || '', e.message);
    return json(res, 502, { error: 'upstream', message: 'The AI service didn’t answer. The site will answer in guide-search mode instead.' });
  }
  if (!text) text = 'I ran the numbers but couldn’t put an answer together. Could you ask that another way?';
  json(res, 200, { text, numbersUsed: rec.calcs, proposals: rec.proposals, links: rec.links, model: MODEL });
}

// ---------- server ----------
const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (url === '/api/health') return json(res, 200, { ok: true, ai: !!API_KEY, model: API_KEY ? MODEL : null });
  if (url === '/api/chat') {
    if (req.method !== 'POST') return json(res, 405, { error: 'method_not_allowed' });
    return chat(req, res).catch(e => { console.error(e); json(res, 500, { error: 'server_error' }); });
  }
  if (url.startsWith('/api/')) return json(res, 404, { error: 'not_found' });
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed');
  serveStatic(req, res);
});
if (require.main === module) {
  server.listen(PORT, HOST, () => {
    console.log('Expansion Guide running at http://localhost:' + PORT);
    console.log(API_KEY ? 'Live AI coach: on (model ' + MODEL + ')' : 'Live AI coach: off — add ANTHROPIC_API_KEY to .env to turn it on. Guide-search mode is active.');
  });
}
module.exports = { server };
