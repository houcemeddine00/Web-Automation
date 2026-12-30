import type { Credentials, CustomerInformation, DeliveryAddress } from '../types';
import { getCredentials } from './users';

export const products = {
  backpack: 'Sauce Labs Backpack',
  bikeLight: 'Sauce Labs Bike Light',
} as const;

export const catalogueSize = 6;

interface RejectedLogin {
  readonly scenario: string;
  /** A function, so credentials are only read when the test runs. */
  readonly credentials: () => Credentials;
  readonly error: string;
}

export const rejectedLogins: readonly RejectedLogin[] = [
  {
    scenario: 'wrong password',
    credentials: () => ({ ...getCredentials('standard'), password: 'not-the-password' }),
    error: 'Username and password do not match any user in this service',
  },
  {
    scenario: 'unknown username',
    credentials: () => ({ ...getCredentials('standard'), username: 'unknown_user' }),
    error: 'Username and password do not match any user in this service',
  },
  {
    scenario: 'empty username',
    credentials: () => ({ ...getCredentials('standard'), username: '' }),
    error: 'Username is required',
  },
  {
    scenario: 'empty password',
    credentials: () => ({ ...getCredentials('standard'), password: '' }),
    error: 'Password is required',
  },
  {
    scenario: 'both fields empty',
    credentials: () => ({ username: '', password: '' }),
    error: 'Username is required',
  },
  {
    scenario: 'locked out account',
    credentials: () => getCredentials('lockedOut'),
    error: 'Sorry, this user has been locked out.',
  },
];

export const validCustomer: CustomerInformation = {
  firstName: 'Test',
  lastName: 'Customer',
  postalCode: '12345',
};

interface InvalidCustomer {
  readonly scenario: string;
  readonly customer: CustomerInformation;
  readonly error: string;
}

export const invalidCustomers: readonly InvalidCustomer[] = [
  {
    scenario: 'first name is missing',
    customer: { ...validCustomer, firstName: '' },
    error: 'First Name is required',
  },
  {
    scenario: 'last name is missing',
    customer: { ...validCustomer, lastName: '' },
    error: 'Last Name is required',
  },
  {
    scenario: 'postal code is missing',
    customer: { ...validCustomer, postalCode: '' },
    error: 'Postal Code is required',
  },
];

export const viewports = [
  { device: 'mobile', viewport: { width: 390, height: 844 } },
  { device: 'tablet', viewport: { width: 820, height: 1180 } },
] as const;

export const deliveryAddress: DeliveryAddress = {
  street: '1 Test Street',
  city: 'Testville',
  state: 'TS',
  zip: '12345',
};

export const employeeTable = {
  totalEmployees: 57,
  defaultPageSize: 10,
  knownEmployee: 'Ashton Cox',
  office: 'Tokyo',
  noMatchTerm: 'no-such-employee',
} as const;
