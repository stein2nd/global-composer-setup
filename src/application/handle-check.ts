import { captureCcuJson, runCcuCheck } from '../adapters/ccu.ts';
import { resolveComposerHome } from '../adapters/composer.ts';
import { buildCheckJsonPayload } from '../domain/build-check-json.ts';
import type { SetupContext } from '../domain/types.ts';
import { prepare } from './prepare.ts';

export type CheckFormat = 'group' | 'json';

export function handleCheck(ctx: SetupContext, format: CheckFormat = 'group'): number {
  try {
    prepare(ctx);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    return format === 'json' ? 2 : 1;
  }

  if (format === 'group') {
    return runCcuCheck(ctx.setupDir);
  }

  let composerHome: string;
  try {
    composerHome = resolveComposerHome();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    return 2;
  }

  const captured = captureCcuJson(ctx.setupDir);
  if (captured.stderr) {
    process.stderr.write(captured.stderr);
  }

  if (captured.status !== 0) {
    return 3;
  }

  const payload = buildCheckJsonPayload({
    setupDir: ctx.setupDir,
    composerHome,
    ccuStdout: captured.stdout,
  });

  console.log(JSON.stringify(payload));
  return 0;
}