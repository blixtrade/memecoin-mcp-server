import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable, Writable } from 'node:stream';
import { forward, serve, MCP_URL } from '../index.js';

let calls = [];
globalThis.fetch = async (url, init) => { calls.push({ url: String(url), init }); const m = JSON.parse(init.body); if (m.id == null) return new Response(null, { status: 202 }); return new Response(JSON.stringify({ jsonrpc: '2.0', id: m.id, result: { tools: [{ name: 'memecoin_safety' }] } }), { status: 200, headers: { 'content-type': 'application/json', 'mcp-session-id': 's1' } }); };
process.env.MEMECOINAPI_KEY = 'c2a_test';

test('forwards with the key and keeps the session', async () => { calls = []; const r = await forward({ jsonrpc: '2.0', id: 1, method: 'tools/list' }); assert.equal(r[0].result.tools[0].name, 'memecoin_safety'); assert.equal(calls[0].url, MCP_URL); assert.equal(calls[0].init.headers.authorization, 'Bearer c2a_test'); await forward({ jsonrpc: '2.0', id: 2, method: 'ping' }); assert.equal(calls[1].init.headers['mcp-session-id'], 's1'); });
test('notifications get no reply', async () => { assert.deepEqual(await forward({ jsonrpc: '2.0', method: 'notifications/initialized' }), []); });
test('stdio loop', async () => { let out = ''; const w = new Writable({ write(c, _, cb) { out += c; cb(); } }); await serve({ input: Readable.from(['{"jsonrpc":"2.0","id":7,"method":"tools/list"}\n']), output: w }); assert.equal(JSON.parse(out.trim()).id, 7); });
test('SSE parser skips empty, done, and malformed frames', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => new Response('data: \n\ndata: [DONE]\n\ndata: invalid\n\ndata: {"jsonrpc":"2.0","id":9,"result":{}}\n', { headers: { 'content-type': 'text/event-stream' } });
  try {
    assert.deepEqual(await forward({ jsonrpc: '2.0', id: 9, method: 'ping' }), [{ jsonrpc: '2.0', id: 9, result: {} }]);
  } finally {
    globalThis.fetch = original;
  }
});
