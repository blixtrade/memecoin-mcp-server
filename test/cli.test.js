import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { MCP_URL } from '../index.js';

function runCli(args, input = '') {
  const result = spawnSync(process.execPath, args, {
    cwd: new URL('../', import.meta.url),
    encoding: 'utf8',
    input,
    timeout: 5000,
  });
  assert.ifError(result.error);
  return result;
}

test('CLI rejects invalid or missing flag values before serving', () => {
  const cases = [
    [['--url', 'ftp://x'], /--url.*http:\/\/.*https:\/\//],
    [['--url', 'https://'], /--url/],
    [['--url'], /--url/],
    [['--url', '--timeout', '10'], /--url/],
    [['--timeout'], /--timeout/],
    [['--timeout', '--url', 'http://gateway.test'], /--timeout/],
  ];
  for (const value of ['-1', '0', '1.5', 'Infinity', '9'.repeat(310), 'abc', '20ms']) {
    cases.push([['--timeout', value], /--timeout.*positive.*integer/i]);
  }
  for (const [args, message] of cases) {
    const result = runCli(['cli.js', ...args]);
    assert.equal(result.status, 1, args.join(' '));
    assert.equal(result.stdout, '');
    assert.match(result.stderr, message);
    assert.doesNotMatch(result.stderr, /\n\s+at /);
  }
});

test('CLI passes URL and timeout to the stdio server and preserves omitted defaults', () => {
  // Echo the outgoing request options without making a network request or starting a timer.
  const script = `
    AbortSignal.timeout = timeoutMs => ({ timeoutMs });
    globalThis.fetch = async (url, { signal }) =>
      new Response(JSON.stringify({ url, timeoutMs: signal.timeoutMs }));
    await import(process.argv[1]);
  `;
  const input = '{"jsonrpc":"2.0","id":1,"method":"ping"}\n';
  const url = 'https://gateway.test/mcp?mode=fast';
  for (const [args, expectedUrl, timeoutMs] of [
    [['--url', url, '--timeout', '1250'], url, 1250],
    [['--url', 'http://localhost:8080/mcp'], 'http://localhost:8080/mcp', 30000],
    [['--timeout', '1'], MCP_URL, 1],
    [[], MCP_URL, 30000],
  ]) {
    const result = runCli(['--input-type=module', '--eval', script, '--', './cli.js', ...args], input);
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(JSON.parse(result.stdout), { url: expectedUrl, timeoutMs });
  }
});
