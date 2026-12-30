#!/usr/bin/env node
import { serve, USAGE } from './index.js';
import { readFileSync } from 'node:fs';

function isEndpoint(value) {
  if (!/^https?:\/\//.test(value)) return false;
  try {
    return Boolean(new URL(value).hostname);
  } catch {
    return false;
  }
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) console.log(USAGE);
else if (args.includes('--version') || args.includes('-v')) console.log(JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version);
else {
  let url, timeoutMs;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--url') {
      url = args[++i];
      if (!isEndpoint(url)) fail('--url requires a valid endpoint starting with http:// or https://');
    } else if (args[i] === '--timeout') {
      const value = args[++i];
      timeoutMs = Number(value);
      if (!/^\d+$/.test(value) || !Number.isFinite(timeoutMs) || timeoutMs <= 0) {
        fail('--timeout requires a positive integer in milliseconds');
      }
    }
  }
  await serve({ url, timeoutMs });
}
