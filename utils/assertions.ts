import { expect } from '@playwright/test';

export function expectNonEmptyString(value: unknown, fieldName: string): void {
  expect(typeof value, `${fieldName} should be a string`).toBe('string');
  expect((value as string).length, `${fieldName} should not be empty`).toBeGreaterThan(0);
}

export function expectNumber(value: unknown, fieldName: string): void {
  expect(typeof value, `${fieldName} should be a number`).toBe('number');
}

export function expectPositiveNumber(value: unknown, fieldName: string): void {
  expectNumber(value, fieldName);
  expect(value as number, `${fieldName} should be greater than 0`).toBeGreaterThan(0);
}

export function expectJsonContentType(headers: Record<string, string>): void {
  const contentType = headers['content-type'] || '';
  expect(contentType, 'Content-Type header should indicate JSON').toContain('application/json');
}
