import { test, expect } from '@playwright/test';
import { ApiClient } from '../utils/apiClient';
import { validateAgainstSchema, formatErrors } from '../utils/schemaValidator';
import { expectJsonContentType } from '../utils/assertions';
import commentSchema from '../schemas/comment.schema.json';

test.describe('Comments - nested route vs query-param route', () => {
  test('both endpoints return equivalent, schema-valid comments for postId=1', async ({ request }) => {
    const api = new ApiClient(request);

    const nestedResponse = await api.getCommentsForPostNested(1);
    const queryResponse = await api.getCommentsForPostQuery(1);

    expect(nestedResponse.status()).toBe(200);
    expect(queryResponse.status()).toBe(200);
    expectJsonContentType(nestedResponse.headers());
    expectJsonContentType(queryResponse.headers());

    const nestedComments = await nestedResponse.json();
    const queryComments = await queryResponse.json();

    expect(Array.isArray(nestedComments)).toBe(true);
    expect(Array.isArray(queryComments)).toBe(true);
    expect(nestedComments.length).toBeGreaterThan(0);

    for (const comment of nestedComments) {
      expect(comment.postId).toBe(1);
      expect(comment).toHaveProperty('id');
      expect(comment).toHaveProperty('name');
      expect(comment).toHaveProperty('email');
      expect(comment).toHaveProperty('body');
    }
    for (const comment of queryComments) {
      expect(comment.postId).toBe(1);
      expect(comment).toHaveProperty('id');
      expect(comment).toHaveProperty('name');
      expect(comment).toHaveProperty('email');
      expect(comment).toHaveProperty('body');
    }

    const sortById = (a: { id: number }, b: { id: number }) => a.id - b.id;
    expect([...nestedComments].sort(sortById)).toEqual([...queryComments].sort(sortById));

    for (const comment of [...nestedComments, ...queryComments]) {
      const { valid, errors } = validateAgainstSchema(commentSchema, comment);
      expect(valid, formatErrors(errors)).toBe(true);
    }
  });
});
