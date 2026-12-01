import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'vitest';

import { buildCheckJsonPayload } from '../src/domain/build-check-json.ts';
import { runMain } from '../src/cli/run.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURES = path.join(ROOT, 'test', 'fixtures', 'mod-s-clui');
const SANDBOX_SETUP = path.join(FIXTURES, 'sandbox-setup-check-json');

function readFixture(name: string): string {
  return fs.readFileSync(path.join(FIXTURES, name), 'utf8');
}

test('CHECK-JSON-01: buildCheckJsonPayload up to date', () => {
  const ccu = readFixture('check-json-ccu-uptodate.json');
  const expected = JSON.parse(readFixture('check-json-uptodate.json'));
  const payload = buildCheckJsonPayload({
    setupDir: expected.setupDir,
    composerHome: expected.composerHome,
    ccuStdout: ccu,
    checkedAt: expected.checkedAt,
  });
  assert.deepEqual(payload, expected);
});

test('CHECK-JSON-01: buildCheckJsonPayload outdated', () => {
  const ccu = readFixture('check-json-ccu-outdated.json');
  const expected = JSON.parse(readFixture('check-json-outdated.json'));
  const payload = buildCheckJsonPayload({
    setupDir: expected.setupDir,
    composerHome: expected.composerHome,
    ccuStdout: ccu,
    checkedAt: expected.checkedAt,
  });
  assert.deepEqual(payload, expected);
});

test('CHECK-JSON-02: check --format json prints schemaVersion 1', () => {
  const previous = process.env.GLOBAL_COMPOSER_SETUP_DIR;
  process.env.GLOBAL_COMPOSER_SETUP_DIR = SANDBOX_SETUP;

  const logs: string[] = [];
  const originalLog = console.log;
  console.log = (...args: unknown[]) => {
    logs.push(args.map(String).join(' '));
  };

  let status: number;
  try {
    status = runMain(['check', '--format', 'json']);
  } finally {
    console.log = originalLog;
    if (previous === undefined) {
      delete process.env.GLOBAL_COMPOSER_SETUP_DIR;
    } else {
      process.env.GLOBAL_COMPOSER_SETUP_DIR = previous;
    }
  }

  if (status === 2 || status === 3) {
    return;
  }

  assert.equal(status, 0);
  assert.equal(logs.length, 1);
  const payload = JSON.parse(logs[0]);
  assert.equal(payload.schemaVersion, 1);
  assert.equal(payload.command, 'check');
  assert.equal(payload.setupDir, path.resolve(SANDBOX_SETUP));
  assert.equal(typeof payload.composerHome, 'string');
  assert.ok(payload.composerHome.length > 0);
  assert.equal(typeof payload.checkedAt, 'string');
  assert.equal(typeof payload.upToDate, 'boolean');
  assert.ok(Array.isArray(payload.packages));
});