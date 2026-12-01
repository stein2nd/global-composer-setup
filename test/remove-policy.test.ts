import assert from 'node:assert/strict';
import { test } from 'vitest';

import { SELF_PACKAGE } from '../src/domain/constants.ts';
import { evaluateRemovePolicy, removeFromUserDeps } from '../src/domain/remove-policy.ts';

test('REMOVE-01: blocks upstream-only without user-deps', () => {
  const result = evaluateRemovePolicy({
    name: 'friendsofphp/php-cs-fixer',
    isDev: false,
    upstreamRequire: { 'friendsofphp/php-cs-fixer': '^3.64' },
    upstreamRequireDev: {},
    userDeps: { require: {}, requireDev: {} },
    materialized: { require: { 'friendsofphp/php-cs-fixer': '^3.64' }, requireDev: {} },
  });
  assert.equal(result.allowed, false);
});

test('REMOVE-02: allows user-deps entry', () => {
  const result = evaluateRemovePolicy({
    name: 'vendor/foo',
    isDev: false,
    upstreamRequire: {},
    upstreamRequireDev: {},
    userDeps: { require: { 'vendor/foo': '^1.0.0' }, requireDev: {} },
    materialized: { require: { 'vendor/foo': '^1.0.0' }, requireDev: {} },
  });
  assert.equal(result.allowed, true);
});

test('REMOVE-03: blocks self remove', () => {
  const result = evaluateRemovePolicy({
    name: SELF_PACKAGE,
    isDev: false,
    upstreamRequire: { [SELF_PACKAGE]: '^1.0.0' },
    upstreamRequireDev: {},
    userDeps: { require: {}, requireDev: {} },
    materialized: { require: { [SELF_PACKAGE]: '^1.0.0' }, requireDev: {} },
  });
  assert.equal(result.allowed, false);
});

test('REMOVE-04: removeFromUserDeps', () => {
  const next = removeFromUserDeps(
    { require: { 'vendor/foo': '^1', 'vendor/bar': '^2' }, requireDev: {} },
    'vendor/foo',
    false,
  );
  assert.deepEqual(next.require, { 'vendor/bar': '^2' });
});