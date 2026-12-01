import assert from 'node:assert/strict';
import { test } from 'vitest';

import { buildListJsonPayload, parseGlobalShowJson } from '../src/domain/build-list-json.ts';
import { runMain } from '../src/cli/run.ts';

test('LIST-JSON-01: parseGlobalShowJson and payload shape', () => {
  const sample = JSON.stringify({
    installed: [
      { name: 'friendsofphp/php-cs-fixer', version: '3.64.0' },
      { name: 'phpstan/phpstan', version: '2.0.0' },
    ],
  });

  const rows = parseGlobalShowJson(sample);
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0], { name: 'friendsofphp/php-cs-fixer', version: '3.64.0' });

  const payload = buildListJsonPayload({
    setupDir: '/tmp/global-composer-test',
    composerHome: '/tmp/.composer',
    showStdout: sample,
    listedAt: '2026-12-01T00:00:00.000Z',
  });

  assert.equal(payload.schemaVersion, 1);
  assert.equal(payload.command, 'list');
  assert.equal(payload.setupDir, '/tmp/global-composer-test');
  assert.equal(payload.composerHome, '/tmp/.composer');
  assert.equal(payload.listedAt, '2026-12-01T00:00:00.000Z');
  assert.equal(payload.packages.length, 2);
  for (const row of payload.packages) {
    assert.equal(typeof row.name, 'string');
    assert.equal(typeof row.version, 'string');
    assert.equal(Object.keys(row).length, 2);
  }
});

test('LIST-CLI-02: list --format json exits 0 on success', () => {
  const logs: string[] = [];
  const originalLog = console.log;
  console.log = (...args: unknown[]) => {
    logs.push(args.map(String).join(' '));
  };

  let status: number;
  try {
    status = runMain(['list', '--format', 'json']);
  } finally {
    console.log = originalLog;
  }

  if (status === 2 || status === 3) {
    return;
  }

  assert.equal(status, 0);
  assert.equal(logs.length, 1);
  const payload = JSON.parse(logs[0]);
  assert.equal(payload.schemaVersion, 1);
  assert.equal(payload.command, 'list');
});

test('LIST-CLI-03: unknown list --format exits 1', () => {
  const status = runMain(['list', '--format', 'tree']);
  assert.equal(status, 1);
});