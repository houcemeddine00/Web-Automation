type LogLevel = 'INFO' | 'WARN' | 'ERROR';

/** Replaces the value of every *_PASSWORD, *_TOKEN and *_SECRET variable. */
export function redactSecrets(message: string): string {
  return Object.entries(process.env)
    .filter(([name, value]) => /_(PASSWORD|TOKEN|SECRET)$/.test(name) && value)
    .reduce((text, [, value]) => text.replaceAll(value as string, '***'), message);
}

function write(level: LogLevel, message: string): void {
  const line = `${new Date().toISOString()} [${level}] ${redactSecrets(message)}`;
  if (level === 'ERROR') {
    console.error(line);
  } else {
    console.log(line);
  }
}

export const logger = {
  info: (message: string): void => write('INFO', message),
  warn: (message: string): void => write('WARN', message),
  error: (message: string): void => write('ERROR', message),
};
