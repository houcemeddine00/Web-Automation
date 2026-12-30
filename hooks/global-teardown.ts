import { rm } from 'node:fs/promises';
import { authDirectory } from '../utils/environment';
import { logger } from '../utils/logger';

/** Deletes this run's saved sessions so no login outlives the run. */
export default async function globalTeardown(): Promise<void> {
  await rm(authDirectory, { recursive: true, force: true });
  logger.info('Saved browser sessions removed.');
}
