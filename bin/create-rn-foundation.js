#!/usr/bin/env node

import { main } from '../src/cli.js';

main(process.argv.slice(2)).catch(error => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`\ncreate-rn-foundation failed: ${message}`);
  process.exitCode = 1;
});
