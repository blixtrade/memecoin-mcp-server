#!/usr/bin/env node
import { serve, USAGE } from './index.js';
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) console.log(USAGE);
else if (args.includes('--version') || args.includes('-v')) console.log(JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version);
else await serve();
