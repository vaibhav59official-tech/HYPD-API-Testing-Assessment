import { test, expect } from '@playwright/test';
import { ApiClient } from '../utils/apiClient';
import { validateAgainstSchema, formatErrors } from '../utils/schemaValidator';
import { expectJsonContentType } from '../utils/assertions';
import userSchema from '../schemas/user.schema.json';

test.describe('Users - GET /users', () => {
  test('returns 200 and a non-empty list of schema-valid users', async ({ request }) => {
    const api = new ApiClient(request);
    const response = await api.getUsers();
    expect(response.status()).toBe(200);
    expectJsonContentType(response.headers());

    const users = await response.json();
    expect(Array.isArray(users)).toBe(true);
    expect(users.length).toBeGreaterThan(0);

    for (const user of users) {
      const { valid, errors } = validateAgainstSchema(userSchema, user);
      expect(valid, formatErrors(errors)).toBe(true);
    }
  });
});

test.describe('Users - GET /users/:id', () => {
  test('returns a single schema-valid user, including nested address/company', async ({ request }) => {
    const api = new ApiClient(request);
    const response = await api.getUser(1);
    expect(response.status()).toBe(200);
    expectJsonContentType(response.headers());

    const user = await response.json();
    const { valid, errors } = validateAgainstSchema(userSchema, user);
    expect(valid, formatErrors(errors)).toBe(true);
  });
});
