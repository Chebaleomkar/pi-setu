import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const guard = fileURLToPath(
  new URL('../scripts/require-publish-script.js', import.meta.url),
);
const hooks = fileURLToPath(
  new URL('../scripts/install-git-hooks.js', import.meta.url),
);
const selftest = fileURLToPath(
  new URL('./release-automation-selftest.sh', import.meta.url),
);

test('direct npm publishing is blocked outside the npm-publish workflow', () => {
  const direct = spawnSync(process.execPath, [guard], {
    encoding: 'utf8',
    env: { ...process.env, PISETU_RELEASE_AUTOMATION: '' },
  });
  assert.notEqual(direct.status, 0);
  assert.match(direct.stderr, /npm-publish workflow/);

  const scripted = spawnSync(process.execPath, [guard], {
    encoding: 'utf8',
    env: { ...process.env, PISETU_RELEASE_AUTOMATION: '1' },
  });
  assert.equal(scripted.status, 0, scripted.stderr);
});

test('release automation helpers pass their selftest', {
  skip: process.platform === 'win32' && 'needs bash and python3',
}, () => {
  const result = spawnSync('bash', [selftest], { encoding: 'utf8' });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
});

test('prepare skips hook install when simple-git-hooks is not installed', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'pisetu-prepare-'));
  const script = path.join(dir, 'install-git-hooks.mjs');
  await fs.copyFile(hooks, script);
  try {
    const result = spawnSync(process.execPath, [script], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stderr, '');
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});
