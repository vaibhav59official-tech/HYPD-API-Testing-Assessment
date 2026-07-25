import { test, expect } from '@playwright/test';
import { ApiClient } from '../utils/apiClient';

test.describe('Negative scenarios', () => {
  test('GET /posts/999999 -> 404 for a non-existent post id', async ({ request }) => {
    const api = new ApiClient(request);
    const response = await api.getPost(999999);
    expect(response.status()).toBe(404);
  });

  test('GET /invalid-endpoint -> 404 for an unknown resource', async ({ request }) => {
    const api = new ApiClient(request);
    const response = await api.getInvalidEndpoint();
    expect(response.status()).toBe(404);
  });

  test('GET /posts/abc -> observed lenient behavior for a non-numeric id', async ({ request }) => {
    const api = new ApiClient(request);
    const response = await api.getPost('abc');
    // Documented assumption: JSONPlaceholder does not validate the id's type
    // and simply fails to find a match, returning 404 rather than 400.
    // We assert the OBSERVED behavior, not an unrealistic 400 expectation.
    expect(response.status()).toBe(404);
  });

  test('POST /posts with missing required fields is accepted (faked, lenient) - documented', async ({ request }) => {
    const api = new ApiClient(request);
    const response = await api.createPost({});
    // Observed behavior: the API fakes creation and does not enforce required
    // fields server-side, so an empty payload still returns 201.
    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.id).toBeDefined();
  });

  test('POST /posts with invalid data types is accepted (faked, lenient) - documented', async ({ request }) => {
    const api = new ApiClient(request);
    const response = await api.createPost({ title: 12345, body: true, userId: 'not-a-number' });
    // Observed behavior: writes are faked and echoed back without type
    // enforcement, so the malformed payload is accepted as-is.
    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.title).toBe(12345);
    expect(body.body).toBe(true);
    expect(body.userId).toBe('not-a-number');
  });
});
