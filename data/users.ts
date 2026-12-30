import path from 'node:path';
import type { Credentials, SessionRole, UserRole } from '../types';
import { authDirectory, requireEnv } from '../utils/environment';

const variablePrefixes: Readonly<Record<UserRole, string>> = {
  standard: 'STANDARD_USER',
  performance: 'PERFORMANCE_USER',
  lockedOut: 'LOCKED_OUT_USER',
};

/** Roles that tests/setup/auth.setup.ts logs in before the browser projects. */
export const sessionRoles: readonly SessionRole[] = ['standard', 'performance'];

/** Read on demand, so a missing variable only fails the tests that need it. */
export function getCredentials(role: UserRole): Credentials {
  const prefix = variablePrefixes[role];
  return {
    username: requireEnv(`${prefix}_USERNAME`),
    password: requireEnv(`${prefix}_PASSWORD`),
  };
}

export function authStatePath(role: SessionRole): string {
  return path.join(authDirectory, `${role}.json`);
}
