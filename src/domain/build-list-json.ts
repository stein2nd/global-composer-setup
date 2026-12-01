export type ListJsonPackage = {
  name: string;
  version: string;
};

export type ListJsonPayload = {
  schemaVersion: 1;
  command: 'list';
  setupDir: string;
  composerHome: string;
  listedAt: string;
  packages: ListJsonPackage[];
};

export function parseGlobalShowJson(stdout: string): ListJsonPackage[] {
  const trimmed = stdout.trim();
  if (!trimmed) {
    return [];
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return [];
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return [];
  }

  const installed = (parsed as Record<string, unknown>).installed;
  if (!Array.isArray(installed)) {
    return [];
  }

  const packages: ListJsonPackage[] = [];
  for (const row of installed) {
    if (!row || typeof row !== 'object' || Array.isArray(row)) {
      continue;
    }
    const name = (row as Record<string, unknown>).name;
    const version = (row as Record<string, unknown>).version;
    if (typeof name !== 'string' || typeof version !== 'string') {
      continue;
    }
    packages.push({ name, version });
  }

  packages.sort((a, b) => a.name.localeCompare(b.name));
  return packages;
}

export function buildListJsonPayload(input: {
  setupDir: string;
  composerHome: string;
  showStdout: string;
  listedAt?: string;
}): ListJsonPayload {
  return {
    schemaVersion: 1,
    command: 'list',
    setupDir: input.setupDir,
    composerHome: input.composerHome,
    listedAt: input.listedAt ?? new Date().toISOString(),
    packages: parseGlobalShowJson(input.showStdout),
  };
}