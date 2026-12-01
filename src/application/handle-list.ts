import { captureComposer, resolveComposerHome, runComposer } from '../adapters/composer.ts';
import { buildListJsonPayload } from '../domain/build-list-json.ts';
import type { SetupContext } from '../domain/types.ts';

export type ListFormat = 'text' | 'json';

export function handleList(ctx: SetupContext, format: ListFormat = 'text'): number {
  if (format === 'text') {
    const home = resolveComposerHome();
    console.log(`COMPOSER_HOME=${home}`);
    return runComposer(['global', 'show']);
  }

  let composerHome: string;
  try {
    composerHome = resolveComposerHome();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    return 2;
  }

  const captured = captureComposer(['global', 'show', '--format=json']);
  if (captured.stderr) {
    process.stderr.write(captured.stderr);
  }

  if (captured.status !== 0) {
    return 3;
  }

  const payload = buildListJsonPayload({
    setupDir: ctx.setupDir,
    composerHome,
    showStdout: captured.stdout,
  });

  console.log(JSON.stringify(payload));
  return 0;
}