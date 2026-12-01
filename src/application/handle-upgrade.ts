import { captureCcuJson } from '../adapters/ccu.ts';
import { allowCcuPlugin, captureComposer, runComposer } from '../adapters/composer.ts';
import { readMaterialized, readUserDeps, writeJson, writeUserDeps } from '../adapters/json-io.ts';
import {
  MATERIALIZED_DESCRIPTION,
  MATERIALIZED_NAME,
  PHP_CONSTRAINT,
  PHP_PACKAGE,
} from '../domain/constants.ts';
import { toComposerJson } from '../domain/materialized.ts';
import { parseCcuJson } from '../domain/parse-ccu-json.ts';
import { isComposerPackageName } from '../domain/parse-add-spec.ts';
import { parseUpgradeArgs } from '../domain/parse-subcommand-args.ts';
import {
  upgradeTargetFromCcu,
  upgradeTargetFromExplicitVersion,
} from '../domain/resolve-upgrade-target.ts';
import { toGlobalInstallSpec } from '../domain/install-spec.ts';
import type { SetupContext } from '../domain/types.ts';
import { prepare } from './prepare.ts';

export function handleUpgrade(ctx: SetupContext, args: string[]): number {
  const parsed = parseUpgradeArgs(args);
  if (parsed.invalid || !isComposerPackageName(parsed.name)) {
    console.error('Usage: global-composer upgrade <vendor/package> [--to <semver>] [--dev]');
    return 1;
  }

  try {
    prepare(ctx);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    return 2;
  }

  const materialized = readMaterialized(ctx.materializedComposerPath) ?? {
    require: { [PHP_PACKAGE]: PHP_CONSTRAINT },
    requireDev: {},
  };

  const section = parsed.isDev ? materialized.requireDev : materialized.require;
  if (!Object.hasOwn(section, parsed.name)) {
    console.error(
      `${parsed.name} is not in materialized ${parsed.isDev ? 'require-dev' : 'require'} (manifest not managed).`,
    );
    return 1;
  }

  let resolved;
  if (parsed.toVersion) {
    const registry = captureComposer(['show', `${parsed.name}:${parsed.toVersion}`, '--format=json']);
    resolved = upgradeTargetFromExplicitVersion(
      parsed.name,
      parsed.toVersion,
      registry.status === 0,
    );
  } else {
    const captured = captureCcuJson(ctx.setupDir);
    if (captured.stderr) {
      process.stderr.write(captured.stderr);
    }
    if (captured.status !== 0) {
      console.error(captured.stderr.trim() || 'CCU check-updates failed.');
      return 3;
    }
    resolved = upgradeTargetFromCcu(parsed.name, parseCcuJson(captured.stdout));
  }

  if (!resolved.ok) {
    console.error(resolved.message);
    return resolved.code;
  }

  const nextRequire = { ...materialized.require };
  const nextRequireDev = { ...materialized.requireDev };
  if (parsed.isDev) {
    nextRequireDev[parsed.name] = resolved.suggestedConstraint;
  } else {
    nextRequire[parsed.name] = resolved.suggestedConstraint;
  }
  nextRequire[PHP_PACKAGE] = PHP_CONSTRAINT;

  const next = {
    name: MATERIALIZED_NAME,
    description: MATERIALIZED_DESCRIPTION,
    require: nextRequire,
    requireDev: nextRequireDev,
  };

  try {
    writeJson(ctx.materializedComposerPath, toComposerJson(next));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    return 2;
  }

  const userDeps = readUserDeps(ctx);
  const userSection = parsed.isDev ? userDeps.requireDev : userDeps.require;
  if (Object.hasOwn(userSection, parsed.name)) {
    const nextUserDeps = {
      require: { ...userDeps.require },
      requireDev: { ...userDeps.requireDev },
    };
    if (parsed.isDev) {
      nextUserDeps.requireDev[parsed.name] = resolved.suggestedConstraint;
    } else {
      nextUserDeps.require[parsed.name] = resolved.suggestedConstraint;
    }
    try {
      writeUserDeps(ctx, nextUserDeps);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(message);
      return 2;
    }
  }

  const allowStatus = allowCcuPlugin();
  if (allowStatus !== 0) {
    return 3;
  }

  const spec = toGlobalInstallSpec(parsed.name, resolved.suggestedConstraint);
  const installStatus = runComposer(['global', 'require', '--', spec]);
  if (installStatus !== 0) {
    return 3;
  }

  console.log(`Upgraded ${parsed.name} to ${resolved.concrete} (manifest + global).`);
  return 0;
}