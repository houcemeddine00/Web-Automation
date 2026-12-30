export type EnvironmentName = 'local' | 'development' | 'staging' | 'production';

export interface EnvironmentConfig {
  /** Name of the environment variable that holds this environment's URL. */
  readonly baseUrlVariable: string;
  /** When true, only tests tagged @readonly may run. */
  readonly readOnly: boolean;
}

/** Every account the suite knows about. */
export type UserRole = 'standard' | 'performance' | 'lockedOut';

/** Accounts that can log in, so they get a saved browser session. */
export type SessionRole = Exclude<UserRole, 'lockedOut'>;

export interface Credentials {
  readonly username: string;
  readonly password: string;
}

export interface CustomerInformation {
  readonly firstName: string;
  readonly lastName: string;
  readonly postalCode: string;
}

export interface DeliveryAddress {
  readonly street: string;
  readonly city: string;
  readonly state: string;
  readonly zip: string;
}

export type SortOption =
  | 'Name (A to Z)'
  | 'Name (Z to A)'
  | 'Price (low to high)'
  | 'Price (high to low)';
