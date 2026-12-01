import { resolvePackageRoot } from '../adapters/package-root.ts';
import { resolveSetupContext } from '../adapters/paths.ts';
import { handleAdd } from '../application/handle-add.ts';
import { handleCheck } from '../application/handle-check.ts';
import { handleInstall } from '../application/handle-install.ts';
import { handleList } from '../application/handle-list.ts';
import { handleRemove } from '../application/handle-remove.ts';
import { handleSync } from '../application/handle-sync.ts';
import { handleUpdate } from '../application/handle-update.ts';
import { handleUpgrade } from '../application/handle-upgrade.ts';
import { parseFormatArg } from '../domain/parse-format-arg.ts';
import { parseAddSpec } from '../domain/parse-add-spec.ts';
import { printUsage } from './usage.ts';

export function runMain(argv: string[]): number {
  const [subcommand, ...rest] = argv;
  const ctx = resolveSetupContext(resolvePackageRoot());

  try {
    if (subcommand === 'check') {
      const parsed = parseFormatArg(rest, {
        allowed: ['group', 'json'],
        defaultFormat: 'group',
      });
      if (parsed.invalid) {
        printUsage();
        return 1;
      }
      return handleCheck(ctx, parsed.format as 'group' | 'json');
    }

    if (subcommand === 'list') {
      const parsed = parseFormatArg(rest, {
        allowed: ['text', 'json'],
        defaultFormat: 'text',
      });
      if (parsed.invalid) {
        printUsage();
        return 1;
      }
      return handleList(ctx, parsed.format as 'text' | 'json');
    }

    switch (subcommand) {
      case 'update':
        if (rest.length > 0) {
          printUsage();
          return 1;
        }
        return handleUpdate(ctx);
      case 'install':
        if (rest.length > 0) {
          printUsage();
          return 1;
        }
        return handleInstall(ctx);
      case 'sync':
        if (rest.some((arg) => arg !== '--dry-run')) {
          printUsage();
          return 1;
        }
        return handleSync(ctx, rest.includes('--dry-run'));
      case 'add': {
        const positional = rest.filter((arg) => arg !== '--dev');
        if (positional.length !== 1 || !parseAddSpec(positional[0]).valid) {
          printUsage();
          return 1;
        }
        return handleAdd(ctx, rest);
      }
      case 'upgrade':
        return handleUpgrade(ctx, rest);
      case 'remove':
        return handleRemove(ctx, rest);
      default:
        printUsage();
        return 1;
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    return 1;
  }
}