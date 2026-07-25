import { test, expect } from '@playwright/test';
import { ApiClient } from '../utils/apiClient';
import { validateAgainstSchema, formatErrors } from '../utils/schemaValidator';
import {
  expectNonEmptyString,
  expectNumber,
  expectPositiveNumber,
  expectJsonContentType,
} from '../utils/assertions';
import todoSchema from '../schemas/todo.schema.json';

test.describe('Todos - GET /todos (basic availability)', () => {
  test('returns 200, an array of 200 todos, each schema-valid with completed as boolean', async ({ request }) => {
    const api = new ApiClient(request);
    const response = await api.getTodos();
    expect(response.status()).toBe(200);
    expectJsonContentType(response.headers());

    const todos = await response.json();
    expect(Array.isArray(todos)).toBe(true);
    expect(todos.length).toBe(200);

    for (const todo of todos) {
      const { valid, errors } = validateAgainstSchema(todoSchema, todo);
      expect(valid, formatErrors(errors)).toBe(true);
      expect(typeof todo.completed).toBe('boolean');
    }
  });
});

test.describe('Todos - GET /todos/:id (single todo)', () => {
  test('returns a single todo with the correct shape and business rules', async ({ request }) => {
    const api = new ApiClient(request);
    const response = await api.getTodo(1);
    expect(response.status()).toBe(200);
    expectJsonContentType(response.headers());

    const todo = await response.json();
    expect(todo.id).toBe(1);
    expectPositiveNumber(todo.id, 'id');
    expectNumber(todo.userId, 'userId');
    expectPositiveNumber(todo.userId, 'userId');
    expectNonEmptyString(todo.title, 'title');
    expect(typeof todo.completed).toBe('boolean');
  });
});
