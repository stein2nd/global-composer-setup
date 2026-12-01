import type { CcuPackageUpdate } from './types.ts';

export type UpgradeTargetResult =
  | { ok: true; concrete: string; suggestedConstraint: string }
  | { ok: false; code: number; message: string };

function pickConcrete(update: CcuPackageUpdate): string | undefined {
  if (typeof update.inRange === 'string' && update.inRange) {
    return update.inRange;
  }
  if (typeof update.latest === 'string' && update.latest) {
    return update.latest;
  }
  return undefined;
}

export function upgradeTargetFromExplicitVersion(
  name: string,
  explicitTo: string,
  registryOk: boolean,
): UpgradeTargetResult {
  if (!registryOk) {
    return {
      ok: false,
      code: 4,
      message: `Cannot resolve ${name}@${explicitTo} on the registry.`,
    };
  }

  return {
    ok: true,
    concrete: explicitTo,
    suggestedConstraint: `^${explicitTo}`,
  };
}

export function upgradeTargetFromCcu(
  name: string,
  updates: CcuPackageUpdate[],
): UpgradeTargetResult {
  const update = updates.find((entry) => entry.package === name);
  if (!update) {
    return {
      ok: false,
      code: 1,
      message: `No upgrade candidate for ${name} (already up to date or not managed in check).`,
    };
  }

  const concrete = pickConcrete(update);
  if (!concrete) {
    return {
      ok: false,
      code: 4,
      message: `No upgrade version resolved for ${name}.`,
    };
  }

  const suggested =
    typeof update.suggestedConstraint === 'string' && update.suggestedConstraint
      ? update.suggestedConstraint
      : `^${concrete}`;

  return { ok: true, concrete, suggestedConstraint: suggested };
}