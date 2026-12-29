import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable, Writable } from 'node:stream';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
import { forward, serve, MCP_URL } from '../index.js';

let calls = [];
globalThis.fetch = async (url, init) => { calls.push({ url: String(url), init }); const m = JSON.parse(init.body); if (m.id == null) return new Response(null, { status: 202 }); return new Response(JSON.stringify({ jsonrpc: '2.0', id: m.id, result: { tools: [{ name: 'memecoin_safety' }] } }), { status: 200, headers: { 'content-type': 'application/json', 'mcp-session-id': 's1' } }); };
process.env.MEMECOINAPI_KEY = 'c2a_test';

test('forwards with the key and keeps the session', async () => { calls = []; const r = await forward({ jsonrpc: '2.0', id: 1, method: 'tools/list' }); assert.equal(r[0].result.tools[0].name, 'memecoin_safety'); assert.equal(calls[0].url, MCP_URL); assert.equal(calls[0].init.headers.authorization, 'Bearer c2a_test'); await forward({ jsonrpc: '2.0', id: 2, method: 'ping' }); assert.equal(calls[1].init.headers['mcp-session-id'], 's1'); });
test('notifications get no reply', async () => { assert.deepEqual(await forward({ jsonrpc: '2.0', method: 'notifications/initialized' }), []); });
test('stdio loop', async () => { let out = ''; const w = new Writable({ write(c, _, cb) { out += c; cb(); } }); await serve({ input: Readable.from(['{"jsonrpc":"2.0","id":7,"method":"tools/list"}\n']), output: w }); assert.equal(JSON.parse(out.trim()).id, 7); });

test('CLI help and version exit without reading stdin', () => {
  for (const flag of ['--help', '-h', '--version', '-v']) {
    const result = spawnSync(process.execPath, ['cli.js', flag], { timeout: 1000, encoding: 'utf8' });
    assert.equal(result.status, 0);
    assert.match(result.stdout, flag.includes('h') ? /memecoin-mcp-server/ : new RegExp(version.replaceAll('.', '\\.')));
  }
});

test('malformed JSON receives a parse error', async () => {
  let out = '';
  const output = new Writable({ write(chunk, _, done) { out += chunk; done(); } });
  await serve({ input: Readable.from(['{not-json\n']), output });
  assert.deepEqual(JSON.parse(out.trim()), { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
});

test('stalled upstream request times out', async () => {
  const original = globalThis.fetch;
  const keepAlive = setTimeout(() => {}, 5000);
  globalThis.fetch = (_url, { signal }) => new Promise((_resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason), { once: true });
  });
  try {
    await assert.rejects(forward({ jsonrpc: '2.0', id: 8, method: 'ping' }, { timeoutMs: 25 }), (error) => error.name === 'TimeoutError');
  } finally {
    clearTimeout(keepAlive);
    globalThis.fetch = original;
  }
});

test('SSE parser skips empty, done, and malformed frames', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => new Response('data: \n\ndata: [DONE]\n\ndata: invalid\n\ndata: {"jsonrpc":"2.0","id":9,"result":{}}\n', { headers: { 'content-type': 'text/event-stream' } });
  try {
    assert.deepEqual(await forward({ jsonrpc: '2.0', id: 9, method: 'ping' }), [{ jsonrpc: '2.0', id: 9, result: {} }]);
  } finally {
    globalThis.fetch = original;
  }
});

async function serveChunks(chunks) {
  calls = [];
  let out = '';
  const output = new Writable({ write(chunk, _, done) { out += chunk; done(); } });
  await serve({ input: Readable.from(chunks), output });
  return out.trim().split('\n').filter(Boolean).map(line => JSON.parse(line));
}

test('serve replies to a single request without a trailing newline', async () => {
  const replies = await serveChunks(['{"jsonrpc":"2.0","id":11,"method":"ping"}']);
  assert.deepEqual(replies.map(reply => reply.id), [11]);
  assert.ok(replies[0].result);
  assert.equal(calls.length, 1);
});

test('serve dispatches a split final request once and in order', async () => {
  const replies = await serveChunks([
    '{"jsonrpc":"2.0","id":12,"method":"ping"}\r\n{"jsonrpc":"2.0",',
    '"id":13,"method":"ping"}  ',
  ]);
  assert.deepEqual(replies.map(reply => reply.id), [12, 13]);
  assert.equal(calls.length, 2);
});

test('serve ignores a whitespace-only tail', async () => {
  const replies = await serveChunks(['{"jsonrpc":"2.0","id":14,"method":"ping"}\n \t']);
  assert.deepEqual(replies.map(reply => reply.id), [14]);
  assert.equal(calls.length, 1);
});

test('serve forwards an unterminated notification without writing a reply', async () => {
  assert.deepEqual(await serveChunks(['{"jsonrpc":"2.0","method":"notifications/initialized"}']), []);
  assert.equal(calls.length, 1);
});

test('serve reports malformed final JSON', async () => {
  assert.deepEqual(await serveChunks(['{bad']), [
    { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } },
  ]);
  assert.equal(calls.length, 0);
});

test('serve forwards key, URL, and timeout options', async () => {
  calls = [];
  const output = new Writable({ write(_chunk, _encoding, done) { done(); } });
  await serve({ input: Readable.from(['{"jsonrpc":"2.0","id":10,"method":"ping"}\n']), output, key: 'k_test', url: 'https://mcp.test/mcp', timeoutMs: 50 });
  assert.equal(calls[0].url, 'https://mcp.test/mcp');
  assert.equal(calls[0].init.headers.authorization, 'Bearer k_test');
  assert.ok(calls[0].init.signal);
});

test('default URL follows MEMECOINAPI_URL set after import', async () => {
  const original = globalThis.fetch;
  const seen = [];
  globalThis.fetch = async (url, init) => { seen.push({ url: String(url), session: init.headers['mcp-session-id'] || null }); return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: {} }), { status: 200, headers: { 'content-type': 'application/json', 'mcp-session-id': String(url).startsWith('https://staging.example.test') ? 'sess-staging' : 'sess-other' } }); };
  process.env.MEMECOINAPI_URL = 'https://staging.example.test';
  try {
    await forward({ jsonrpc: '2.0', id: 1, method: 'ping' });
    assert.equal(seen[0].url, 'https://staging.example.test/mcp');
    await forward({ jsonrpc: '2.0', id: 2, method: 'ping' });
    assert.equal(seen[1].session, 'sess-staging');
    await forward({ jsonrpc: '2.0', id: 3, method: 'ping' }, { url: 'https://other.example.test/mcp' });
    assert.equal(seen[2].session, null);
    assert.equal(seen[2].url, 'https://other.example.test/mcp');
    process.env.MEMECOINAPI_URL = 'https://staging.example.test/';
    await forward({ jsonrpc: '2.0', id: 4, method: 'ping' });
    assert.equal(seen[3].url, 'https://staging.example.test/mcp');
    assert.equal(seen[3].session, 'sess-staging');
    await forward({ jsonrpc: '2.0', id: 5, method: 'ping' }, { url: 'https://other.example.test/mcp' });
    assert.equal(seen[4].session, 'sess-other');
  } finally {
    delete process.env.MEMECOINAPI_URL;
    globalThis.fetch = original;
  }
});
