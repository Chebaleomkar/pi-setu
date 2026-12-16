// The footer is the last thing `pisetu --help` shows. These tests pin that it
// reads friendly and points to the docs, without touching the sections above.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../bin/cli.js', import.meta.url));

function runHelp() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pisetu-footer-'));
  try {
    const env = { ...process.env, PISETU_CONFIG_DIR: dir, NO_COLOR: '1' };
    const result = spawnSync(process.execPath, [cli, '--help'], {
      env,
      encoding: 'utf8',
    });
    return `${result.stdout}${result.stderr}`;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('pisetu --help footer points to the docs', () => {
  assert.match(
    runHelp(),
    /or read the docs at https:\/\/console\.inference\.paytm\.com\/documentation\./,
  );
});

test('pisetu --help footer reads friendly and keeps the per-command hint', () => {
  const output = runHelp();
  assert.match(
    output,
    /Need a hand\? Run pisetu <command> help for command-specific usage,/,
  );
  // The old terse footer is gone.
  assert.doesNotMatch(
    output,
    /Use pisetu <command> help for command-specific usage\./,
  );
});
