import { call, addr, API, KEY_URL, MemecoinApiError } from './lib/client.js';
import { usd, pct, num, short, ago, yes, table } from './lib/format.js';
export { API, KEY_URL, MemecoinApiError };

export const MCP_URL = API + '/mcp';
export const USAGE = 'Usage: memecoin-mcp-server   (stdio MCP server; forwards to ' + 'https://api.memecoinapi.com/mcp)';

const sessions = new Map();

/** Forward one JSON-RPC message to the hosted MCP server. Returns the reply objects (none for a notification). */
export async function forward(msg, { key = process.env.MEMECOINAPI_KEY, url = (process.env.MEMECOINAPI_URL || API).replace(/\/$/, '') + '/mcp', timeoutMs = 30000 } = {}) {
  const target = url;
  const current = sessions.get(target) || null;
  const r = await fetch(target, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', 'user-agent': 'memecoin-mcp-server', ...(key ? { authorization: 'Bearer ' + key } : {}), ...(current ? { 'mcp-session-id': current } : {}) },
    body: JSON.stringify(msg),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const next = r.headers.get('mcp-session-id');
  if (next) sessions.set(target, next);
  if (r.status === 202) return [];
  const text = await r.text();
  if (!text.trim()) return [];
  if ((r.headers.get('content-type') || '').includes('text/event-stream')) {
    const replies = [];
    for (const line of text.split(/\r?\n/)) {
      if (!line.startsWith('data:')) continue;
      const payload = line.slice(5).trim();
      if (!payload || payload === '[DONE]') continue;
      try { replies.push(JSON.parse(payload)); } catch { /* Ignore malformed frames, keep valid replies. */ }
    }
    return replies;
  }
  try { return [JSON.parse(text)]; } catch { return msg.id != null ? [{ jsonrpc: '2.0', id: msg.id, error: { code: -32603, message: 'HTTP ' + r.status + ': ' + text.slice(0, 200) } }] : []; }
}

/** stdio loop: one JSON-RPC message per line in, replies out. */
export async function serve({ input = process.stdin, output = process.stdout, key, url, timeoutMs } = {}) {
  async function dispatch(line) {
    if (!line) return;
    let msg;
    try { msg = JSON.parse(line); } catch {
      output.write(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }) + '\n');
      return;
    }
    try {
      const replies = await forward(msg, { key, url, timeoutMs });
      for (const reply of replies) output.write(JSON.stringify(reply) + '\n');
    } catch (e) {
      if (msg.id != null) {
        output.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, error: { code: -32603, message: e.message } }) + '\n');
      }
    }
  }

  let buf = '';
  input.setEncoding?.('utf8');
  for await (const chunk of input) {
    buf += chunk;
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      await dispatch(buf.slice(0, i).trim());
      buf = buf.slice(i + 1);
    }
  }
  await dispatch(buf.trim());
}

export async function run() { await serve(); return null; }
