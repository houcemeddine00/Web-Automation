import { existsSync } from 'node:fs';
import path from 'node:path';
import { environments } from '../config/environments';
import type { EnvironmentName } from '../types';

const projectRoot = path.resolve(__dirname, '..');
const envFile = path.join(projectRoot, '.env');

// Bun loads .env itself, but Playwright workers and IDE plugins run on Node.
// Variables that are already set (for example by CI) always win.
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Environment variable ${name} is not set. See .env.example.`);
  }
  return value;
}

function positiveInteger(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${name} must be a positive integer, received "${raw}".`);
  }
  return value;
}

function isEnvironmentName(value: string): value is EnvironmentName {
  return Object.hasOwn(environments, value);
}

function resolveEnvironmentName(): EnvironmentName {
  const name = process.env.TEST_ENV || 'local';
  if (!isEnvironmentName(name)) {
    throw new Error(
      `TEST_ENV "${name}" is unknown. Use one of: ${Object.keys(environments).join(', ')}.`,
    );
  }
  return name;
}

function resolveViewport(): { width: number; height: number } {
  const raw = process.env.VIEWPORT || '1280x720';
  const match = /^(\d+)x(\d+)$/.exec(raw);
  if (!match) {
    throw new Error(`VIEWPORT must look like 1280x720, received "${raw}".`);
  }
  return { width: Number(match[1]), height: Number(match[2]) };
}

const name = resolveEnvironmentName();
const { baseUrlVariable, readOnly } = environments[name];

export const environment = {
  name,
  readOnly,
  baseURL: requireEnv(baseUrlVariable),
  isCI: Boolean(process.env.CI),
  headless: process.env.HEADLESS !== 'false',
  viewport: resolveViewport(),
  workers: process.env.WORKERS ? positiveInteger('WORKERS', 1) : undefined,
  timeouts: {
    test: positiveInteger('TEST_TIMEOUT_MS', 30_000),
    expect: positiveInteger('EXPECT_TIMEOUT_MS', 10_000),
    action: positiveInteger('ACTION_TIMEOUT_MS', 10_000),
    navigation: positiveInteger('NAVIGATION_TIMEOUT_MS', 30_000),
  },
} as const;

// Workers inherit this from the main process, so one run shares one folder
// while two runs at the same time never touch each other's sessions.
process.env.AUTH_RUN_ID ??= String(process.pid);

export const authDirectory = path.join(projectRoot, '.auth', process.env.AUTH_RUN_ID);
