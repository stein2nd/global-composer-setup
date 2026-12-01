export type ParsedUpgradeArgs =
  | { name: string; isDev: boolean; toVersion?: string; invalid: false }
  | { name: string; isDev: boolean; toVersion?: string; invalid: true };

export function parseUpgradeArgs(args: string[]): ParsedUpgradeArgs {
  let isDev = false;
  let toVersion: string | undefined;
  const positional: string[] = [];

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--dev') {
      isDev = true;
    } else if (arg === '--to') {
      const value = args[i + 1];
      if (!value || value.startsWith('--')) {
        return { name: '', isDev, invalid: true };
      }
      toVersion = value;
      i += 1;
    } else {
      positional.push(arg);
    }
  }

  if (positional.length !== 1) {
    return { name: '', isDev, toVersion, invalid: true };
  }

  return { name: positional[0], isDev, toVersion, invalid: false };
}

export type ParsedRemoveArgs =
  | { name: string; isDev: boolean; keepGlobal: boolean; invalid: false }
  | { name: string; isDev: boolean; keepGlobal: boolean; invalid: true };

export function parseRemoveArgs(args: string[]): ParsedRemoveArgs {
  let isDev = false;
  let keepGlobal = false;
  const positional: string[] = [];

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--dev') {
      isDev = true;
    } else if (arg === '--keep-global') {
      keepGlobal = true;
    } else {
      positional.push(arg);
    }
  }

  if (positional.length !== 1) {
    return { name: '', isDev, keepGlobal, invalid: true };
  }

  return { name: positional[0], isDev, keepGlobal, invalid: false };
}