import { environment } from '../utils/environment';
import { logger } from '../utils/logger';

export default function globalSetup(): void {
  logger.info(`Environment: ${environment.name} (${environment.baseURL})`);
  if (environment.readOnly) {
    logger.warn('Read-only environment: only tests tagged @readonly will run.');
  }
}
