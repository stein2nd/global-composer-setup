import { extractJsonObject } from './parse-ccu-json.ts';

export type CheckJsonPackage = {
  name: string;
  current: string;
  wanted: string;
  constraint?: string;
  suggestedConstraint?: string;
  dev: boolean;
  group?: string;
};

export type CheckJsonPayload = {
  schemaVersion: 1;
  command: 'check';
  setupDir: string;
  composerHome: string;
  checkedAt: string;
  upToDate: boolean;
  packages: CheckJsonPackage[];
};

type CcuJsonEntry = {
  constraint?: string;
  installed?: string;
  dev?: boolean;
  inRange?: string | null;
  latest?: string | null;
  suggestedConstraint?: string;
  group?: string;
};

function pickWanted(raw: CcuJsonEntry): string {
  if (typeof raw.inRange === 'string' && raw.inRange) {
    return raw.inRange;
  }
  if (typeof raw.latest === 'string' && raw.latest) {
    return raw.latest;
  }
  return '';
}

function isOutdated(raw: CcuJsonEntry): boolean {
  const installed = typeof raw.installed === 'string' ? raw.installed : '';
  const wanted = pickWanted(raw);
  if (wanted && installed && wanted !== installed) {
    return true;
  }

  if (
    typeof raw.suggestedConstraint === 'string' &&
    typeof raw.constraint === 'string' &&
    raw.suggestedConstraint !== raw.constraint
  ) {
    return true;
  }

  return false;
}

export function buildCheckJsonPackages(ccuStdout: string): CheckJsonPackage[] {
  const data = extractJsonObject(ccuStdout);
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return [];
  }

  const packages: CheckJsonPackage[] = [];

  for (const [name, rawValue] of Object.entries(data as Record<string, unknown>)) {
    if (!rawValue || typeof rawValue !== 'object' || Array.isArray(rawValue)) {
      continue;
    }

    const raw = rawValue as CcuJsonEntry;
    if (!isOutdated(raw)) {
      continue;
    }

    const current = typeof raw.installed === 'string' && raw.installed ? raw.installed : '';
    const wanted = pickWanted(raw);
    if (!current || !wanted) {
      continue;
    }

    const entry: CheckJsonPackage = {
      name,
      current,
      wanted,
      dev: Boolean(raw.dev),
    };

    if (typeof raw.constraint === 'string' && raw.constraint) {
      entry.constraint = raw.constraint;
    }
    if (typeof raw.suggestedConstraint === 'string' && raw.suggestedConstraint) {
      entry.suggestedConstraint = raw.suggestedConstraint;
    }
    if (typeof raw.group === 'string' && raw.group) {
      entry.group = raw.group;
    }

    packages.push(entry);
  }

  packages.sort((a, b) => a.name.localeCompare(b.name));
  return packages;
}

export function buildCheckJsonPayload(input: {
  setupDir: string;
  composerHome: string;
  ccuStdout: string;
  checkedAt?: string;
}): CheckJsonPayload {
  const packages = buildCheckJsonPackages(input.ccuStdout);

  return {
    schemaVersion: 1,
    command: 'check',
    setupDir: input.setupDir,
    composerHome: input.composerHome,
    checkedAt: input.checkedAt ?? new Date().toISOString(),
    upToDate: packages.length === 0,
    packages,
  };
}