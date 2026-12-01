export type ParsedFormatArg =
  | { format: string; invalid: false }
  | { format: null; invalid: true };

export function parseFormatArg(
  restArgs: string[],
  {
    allowed,
    defaultFormat,
    flag = '--format',
  }: { allowed: string[]; defaultFormat: string; flag?: string },
): ParsedFormatArg {
  let format = defaultFormat;
  const extras: string[] = [];

  for (let i = 0; i < restArgs.length; i += 1) {
    const arg = restArgs[i];
    if (arg === flag) {
      const value = restArgs[i + 1];
      if (value === undefined || !allowed.includes(value)) {
        return { format: null, invalid: true };
      }
      format = value;
      i += 1;
    } else {
      extras.push(arg);
    }
  }

  if (extras.length > 0) {
    return { format: null, invalid: true };
  }

  return { format, invalid: false };
}