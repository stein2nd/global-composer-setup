import { SELF_PACKAGE } from './constants.ts';
import type { ConstraintMap, UserDeps } from './types.ts';

export function evaluateRemovePolicy(input: {
  name: string;
  isDev: boolean;
  upstreamRequire: ConstraintMap;
  upstreamRequireDev: ConstraintMap;
  userDeps: UserDeps;
  materialized: { require: ConstraintMap; requireDev: ConstraintMap } | null;
}): { allowed: boolean; reason?: string } {
  if (input.name === SELF_PACKAGE) {
    return {
      allowed: false,
      reason: `Refusing to remove ${SELF_PACKAGE} via remove (use composer global remove separately if needed).`,
    };
  }

  const userSection = input.isDev ? input.userDeps.requireDev : input.userDeps.require;
  if (Object.hasOwn(userSection, input.name)) {
    return { allowed: true };
  }

  const upstreamSection = input.isDev ? input.upstreamRequireDev : input.upstreamRequire;
  if (Object.hasOwn(upstreamSection, input.name)) {
    return {
      allowed: false,
      reason:
        'Package is upstream-managed. Add an explicit user-deps entry or edit user-deps.json before remove.',
    };
  }

  const matSection = input.isDev
    ? (input.materialized?.requireDev ?? {})
    : (input.materialized?.require ?? {});
  if (Object.hasOwn(matSection, input.name)) {
    return { allowed: true };
  }

  return {
    allowed: false,
    reason: 'Package is not in the effective manifest for this section.',
  };
}

export function removeFromUserDeps(userDeps: UserDeps, name: string, isDev: boolean): UserDeps {
  const next: UserDeps = {
    require: { ...userDeps.require },
    requireDev: { ...userDeps.requireDev },
  };

  if (isDev) {
    delete next.requireDev[name];
  } else {
    delete next.require[name];
  }

  return next;
}