import { test, expect } from '@playwright/test';
import { ReqResClient } from '../../utils/reqresClient';
import { reqresApiKeyOrSkip } from '../../utils/reqresConfig';
import { expectJsonContentType } from '../../utils/assertions';

test.describe('ReqRes - authenticated products CRUD', () => {
  test.describe.configure({ mode: 'serial' });

  const productName = `API Test Product ${Date.now()}`;
  let recordId: string;

  test('CREATE - POST a product record with a valid API key', async ({ request }) => {
    const apiKey = reqresApiKeyOrSkip();
    const client = new ReqResClient(request, apiKey);

    const response = await client.createProduct({
      name: productName,
      price: 12.99,
      category: 'Automation',
      in_stock: true,
    });

    expect(response.status()).toBe(201);
    expectJsonContentType(response.headers());

    const body = await response.json();
    expect(body.data.id).toBeTruthy();
    expect(body.data.data.name).toBe(productName);
    expect(body.data.data.price).toBe(12.99);
    expect(body.data.data.category).toBe('Automation');
    expect(body.data.data.in_stock).toBe(true);

    recordId = body.data.id;
  });

  test('READ - GET the created product by id', async ({ request }) => {
    const apiKey = reqresApiKeyOrSkip();
    const client = new ReqResClient(request, apiKey);

    const response = await client.getProduct(recordId);
    expect(response.status()).toBe(200);
    expectJsonContentType(response.headers());

    const body = await response.json();
    expect(body.data.id).toBe(recordId);
    expect(body.data.data.name).toBe(productName);
  });

  test('UPDATE - PUT the product price and stock status', async ({ request }) => {
    const apiKey = reqresApiKeyOrSkip();
    const client = new ReqResClient(request, apiKey);

    const response = await client.updateProduct(recordId, {
      name: productName,
      price: 19.99,
      category: 'Automation',
      in_stock: false,
    });
    expect(response.status()).toBe(200);
    expectJsonContentType(response.headers());

    const body = await response.json();
    expect(body.data.id).toBe(recordId);
    expect(body.data.data.price).toBe(19.99);
    expect(body.data.data.in_stock).toBe(false);
    expect(body.data.data.name).toBe(productName);

    const readBack = await client.getProduct(recordId);
    expect(readBack.status()).toBe(200);
    const persisted = await readBack.json();
    expect(persisted.data.data.price).toBe(19.99);
    expect(persisted.data.data.in_stock).toBe(false);
  });

  test('DELETE - remove the product record', async ({ request }) => {
    const apiKey = reqresApiKeyOrSkip();
    const client = new ReqResClient(request, apiKey);

    const response = await client.deleteProduct(recordId);
    // Observed behavior: ReqRes returns 204 No Content on successful delete.
    expect(response.status()).toBe(204);
  });

  test('READ after DELETE - record is no longer returned', async ({ request }) => {
    const apiKey = reqresApiKeyOrSkip();
    const client = new ReqResClient(request, apiKey);

    const response = await client.getProduct(recordId);
    // Observed behavior: deleted records return 404 on subsequent GET.
    expect(response.status()).toBe(404);
  });
});
