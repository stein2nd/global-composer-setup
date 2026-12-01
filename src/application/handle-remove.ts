import { captureComposer } from '../adapters/composer.ts';
import {
  ensureSetupDir,
  readConstraintMap,
  readJson,
  readMaterialized,
  readUserDeps,
  writeUserDeps,
} from '../adapters/json-io.ts';
import { evaluateRemovePolicy, removeFromUserDeps } from '../domain/remove-policy.ts';
import { parseRemoveArgs } from '../domain/parse-subcommand-args.ts';
import { isComposerPackageName } from '../domain/parse-add-spec.ts';
import type { SetupContext } from '../domain/types.ts';
import { syncManifest } from './sync-manifest.ts';

export function handleRemove(ctx: SetupContext, args: string[]): number {
  const parsed = parseRemoveArgs(args);
  if (parsed.invalid || !isComposerPackageName(parsed.name)) {
    console.error('Usage: global-composer remove <vendor/package> [--dev] [--keep-global]');
    return 1;
  }

  try {
    ensureSetupDir(ctx);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    return 2;
  }

  const upstream = readJson(ctx.upstreamComposerPath);
  const userDeps = readUserDeps(ctx);
  const materialized = readMaterialized(ctx.materializedComposerPath);

  const policy = evaluateRemovePolicy({
    name: parsed.name,
    isDev: parsed.isDev,
    upstreamRequire: readConstraintMap(upstream?.require),
    upstreamRequireDev: readConstraintMap(upstream?.['require-dev']),
    userDeps,
    materialized,
  });

  if (!policy.allowed) {
    console.error(policy.reason ?? 'Remove not allowed.');
    return 1;
  }

  const nextUserDeps = removeFromUserDeps(userDeps, parsed.name, parsed.isDev);
  try {
    writeUserDeps(ctx, nextUserDeps);
    syncManifest(ctx);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    return 2;
  }

  const actions = ['user-deps', 'manifest'];
  if (!parsed.keepGlobal) {
    const result = captureComposer(['global', 'remove', parsed.name, '--no-interaction']);
    if (result.status !== 0) {
      const message = result.stderr.trim() || 'composer global remove failed.';
      if (!/not found|is not installed/i.test(message)) {
        console.error(message);
        return 3;
      }
    } else {
      actions.push('global');
    }
  }

  console.log(`Removed ${parsed.name} (${actions.join(', ')}).`);
  return 0;
}