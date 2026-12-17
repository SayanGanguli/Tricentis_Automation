import { readFileSync } from 'node:fs';

export interface LoginData {
  invalidEmail: string;
  incorrectPassword: string;
  emailDomain: string;
}

export interface RegistrationData {
  emailDomain: string;
  firstName: string;
  lastName: string;
  password: string;
  gender: 'Male' | 'Female';
}

function readJson(relativePath: string): unknown {
  return JSON.parse(readFileSync(relativePath, 'utf8')) as unknown;
}

function requireObject(value: unknown, name: string): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new TypeError(`Test data "${name}" must contain a JSON object.`);
  }
  return value as Record<string, unknown>;
}

function requireString(record: Record<string, unknown>, key: string, name: string): string {
  const value = record[key];
  if (typeof value !== 'string' || value.length === 0) {
    throw new TypeError(`Test data "${name}.${key}" must be a non-empty string.`);
  }
  return value;
}

export function loadLoginData(): LoginData {
  const root = requireObject(readJson('test-data/login.data.json'), 'login');
  const login = requireObject(root.login, 'login');
  return {
    invalidEmail: requireString(login, 'invalidEmail', 'login'),
    incorrectPassword: requireString(login, 'incorrectPassword', 'login'),
    emailDomain: requireString(login, 'emailDomain', 'login'),
  };
}

export function loadRegistrationData(): RegistrationData {
  const root = requireObject(readJson('test-data/registration.data.json'), 'registration');
  const registration = requireObject(root.registration, 'registration');
  const gender = requireString(registration, 'gender', 'registration');
  if (gender !== 'Male' && gender !== 'Female') {
    throw new TypeError('Test data "registration.gender" must be "Male" or "Female".');
  }
  return {
    emailDomain: requireString(registration, 'emailDomain', 'registration'),
    firstName: requireString(registration, 'firstName', 'registration'),
    lastName: requireString(registration, 'lastName', 'registration'),
    password: requireString(registration, 'password', 'registration'),
    gender,
  };
}
