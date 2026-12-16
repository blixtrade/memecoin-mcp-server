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
test('serve forwards key, URL, and timeout options', async () => {
  calls = [];
  const output = new Writable({ write(_chunk, _encoding, done) { done(); } });
  await serve({ input: Readable.from(['{"jsonrpc":"2.0","id":10,"method":"ping"}\n']), output, key: 'k_test', url: 'https://mcp.test/mcp', timeoutMs: 50 });
  assert.equal(calls[0].url, 'https://mcp.test/mcp');
  assert.equal(calls[0].init.headers.authorization, 'Bearer k_test');
  assert.ok(calls[0].init.signal);
});
