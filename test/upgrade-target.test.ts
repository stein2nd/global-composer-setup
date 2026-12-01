import assert from 'node:assert/strict';
import { test } from 'vitest';

import { applyCcuUpdates } from '../src/domain/apply-ccu-updates.ts';
import { PHP_CONSTRAINT, PHP_PACKAGE, MATERIALIZED_DESCRIPTION, MATERIALIZED_NAME } from '../src/domain/constants.ts';
import type { CcuPackageUpdate } from '../src/domain/types.ts';

test('UPGRADE-01: applyCcuUpdates touches only packages with suggestedConstraint', () => {
  const current = {
    name: MATERIALIZED_NAME,
    description: MATERIALIZED_DESCRIPTION,
    require: {
      [PHP_PACKAGE]: PHP_CONSTRAINT,
      'friendsofphp/php-cs-fixer': '^3.64',
      'phpstan/phpstan': '^2.0',
    },
    requireDev: {},
  };

  const updates: CcuPackageUpdate[] = [
    {
      package: 'friendsofphp/php-cs-fixer',
      constraint: '^3.64',
      dev: false,
      inRange: '3.95.0',
      latest: '3.95.0',
      suggestedConstraint: '^3.95',
    },
  ];

  const next = applyCcuUpdates(current, updates);
  assert.equal(next.require['friendsofphp/php-cs-fixer'], '^3.95');
  assert.equal(next.require['phpstan/phpstan'], '^2.0');
});