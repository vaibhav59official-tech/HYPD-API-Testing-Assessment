import { test, expect } from '@playwright/test';
import { ReqResClient } from '../../utils/reqresClient';
import { expectJsonContentType } from '../../utils/assertions';

test.describe('ReqRes - API key negative scenarios', () => {
  test('GET /api/collections/products/records without x-api-key returns 401', async ({ request }) => {
    const client = new ReqResClient(request);
    const response = await client.listProducts();

    expect(response.status()).toBe(401);
    expectJsonContentType(response.headers());

    const body = await response.json();
    expect(body.error).toBe('missing_api_key');
    expect(body.message).toContain('x-api-key');
  });

  test('GET /api/collections/products/records with invalid x-api-key returns 403', async ({ request }) => {
    const client = new ReqResClient(request, 'invalid-key-not-real');
    const response = await client.listProducts();

    expect(response.status()).toBe(403);
    expectJsonContentType(response.headers());
  });
});
