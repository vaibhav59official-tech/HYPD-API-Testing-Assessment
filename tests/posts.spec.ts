import { test, expect } from '@playwright/test';
import { ApiClient } from '../utils/apiClient';
import { validateAgainstSchema, formatErrors } from '../utils/schemaValidator';
import { expectNonEmptyString, expectNumber, expectPositiveNumber, expectJsonContentType } from '../utils/assertions';
import postSchema from '../schemas/post.schema.json';
import postUserData from '../data/postUserData.json';

test.describe('Posts - GET /posts (basic availability)', () => {
  test('returns 200, an array of 100 posts, each schema-valid', async ({ request }) => {
    const api = new ApiClient(request);
    const response = await api.getPosts();
    expect(response.status()).toBe(200);
    expectJsonContentType(response.headers());

    const posts = await response.json();
    expect(Array.isArray(posts)).toBe(true);
    expect(posts.length).toBe(100);

    for (const post of posts) {
      expect(post).toHaveProperty('id');
      expect(post).toHaveProperty('userId');
      expect(post).toHaveProperty('title');
      expect(post).toHaveProperty('body');
      const { valid, errors } = validateAgainstSchema(postSchema, post);
      expect(valid, formatErrors(errors)).toBe(true);
    }
  });
});

test.describe('Posts - GET /posts/:id (single post)', () => {
  test('returns a single post with the correct shape', async ({ request }) => {
    const api = new ApiClient(request);
    const response = await api.getPost(1);
    expect(response.status()).toBe(200);
    expectJsonContentType(response.headers());

    const post = await response.json();
    expect(post.id).toBe(1);
    expectPositiveNumber(post.id, 'id');
    expectNumber(post.userId, 'userId');
    expectNonEmptyString(post.title, 'title');
    expectNonEmptyString(post.body, 'body');
  });
});

test.describe('Posts - GET /posts?userId= (filter by user)', () => {
  test('returns only posts belonging to the requested user', async ({ request }) => {
    const api = new ApiClient(request);
    const response = await api.getPostsByUser(1);
    expect(response.status()).toBe(200);
    expectJsonContentType(response.headers());

    const posts = await response.json();
    expect(Array.isArray(posts)).toBe(true);
    expect(posts.length).toBeGreaterThan(0);
    for (const post of posts) {
      expect(post.userId).toBe(1);
    }
  });
});

test.describe('Posts - data-driven ownership checks', () => {
  // Same assertion logic runs once per row of postUserData.json instead of
  // being copy-pasted per id (assignment section 8: data-driven testing).
  for (const { postId, expectedUserId } of postUserData) {
    test(`post ${postId} should belong to user ${expectedUserId}`, async ({ request }) => {
      const api = new ApiClient(request);
      const response = await api.getPost(postId);
      expect(response.status()).toBe(200);
      expectJsonContentType(response.headers());

      const post = await response.json();
      expect(post.userId).toBe(expectedUserId);
    });
  }
});

test.describe('Posts - POST /posts (create - faked by the API)', () => {
  test('creates a post and returns 201 with the echoed payload plus a generated id', async ({ request }) => {
    const api = new ApiClient(request);
    const payload = {
      title: 'API testing assignment',
      body: 'Created by automation test',
      userId: 1,
    };

    const response = await api.createPost(payload);
    expect(response.status()).toBe(201);
    expectJsonContentType(response.headers());

    const created = await response.json();
    expect(created.title).toBe(payload.title);
    expect(created.body).toBe(payload.body);
    expect(created.userId).toBe(payload.userId);
    expect(created.id).toBeDefined();
    // Assumption: JSONPlaceholder fakes writes. The returned id is generated
    // client-side by the fake API and is NOT persisted server-side.
  });
});

test.describe('Posts - PUT /posts/:id (full update - faked)', () => {
  test('updates a post and echoes back the submitted fields', async ({ request }) => {
    const api = new ApiClient(request);
    const payload = { id: 1, title: 'Updated title', body: 'Updated body', userId: 1 };

    const response = await api.updatePost(1, payload);
    expect(response.status()).toBe(200);
    expectJsonContentType(response.headers());

    const updated = await response.json();
    expect(updated.id).toBe(1);
    expect(updated.title).toBe(payload.title);
    expect(updated.body).toBe(payload.body);
    expect(updated.userId).toBe(payload.userId);
  });
});

test.describe('Posts - PATCH /posts/:id (partial update - faked)', () => {
  test('updates only the submitted field and retains the rest', async ({ request }) => {
    const api = new ApiClient(request);
    const response = await api.patchPost(1, { title: 'Partially updated title' });
    expect(response.status()).toBe(200);
    expectJsonContentType(response.headers());

    const patched = await response.json();
    expect(patched.title).toBe('Partially updated title');
    expect(patched.id).toBe(1);
    expect(patched.body).toBeDefined();
    expect(patched.userId).toBeDefined();
  });
});

test.describe('Posts - DELETE /posts/:id (faked, not persisted)', () => {
  test('returns a successful delete response', async ({ request }) => {
    const api = new ApiClient(request);
    const response = await api.deletePost(1);
    // Observed behavior: JSONPlaceholder returns 200 with an empty JSON object.
    expect(response.status()).toBe(200);
    expectJsonContentType(response.headers());
    const body = await response.json();
    expect(body).toEqual({});
  });

  test('does NOT assume GET /posts/1 returns 404 afterward (delete is not persisted)', async ({ request }) => {
    const api = new ApiClient(request);
    const response = await api.getPost(1);
    // Known limitation, documented per the assignment: deletes are faked, so the
    // resource is still retrievable afterward. We assert the observed 200,
    // not an unrealistic 404.
    expect(response.status()).toBe(200);
    expectJsonContentType(response.headers());
  });
});
