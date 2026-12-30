import type { EnvironmentConfig, EnvironmentName } from '../types';

export const environments: Readonly<Record<EnvironmentName, EnvironmentConfig>> = {
  local: { baseUrlVariable: 'LOCAL_BASE_URL', readOnly: false },
  development: { baseUrlVariable: 'DEVELOPMENT_BASE_URL', readOnly: false },
  staging: { baseUrlVariable: 'STAGING_BASE_URL', readOnly: false },
  production: { baseUrlVariable: 'PRODUCTION_BASE_URL', readOnly: true },
};

/** Public component demos used only by tests/examples. */
export const exampleSites = {
  dataTables: 'https://datatables.net',
  ariaPatterns: 'https://www.w3.org/WAI/ARIA/apg/patterns',
  theInternet: 'https://the-internet.herokuapp.com',
} as const;
