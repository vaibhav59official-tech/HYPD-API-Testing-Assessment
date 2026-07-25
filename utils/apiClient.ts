import { APIRequestContext, APIResponse } from '@playwright/test';

/**
 * Thin, reusable wrapper around Playwright's request context.
 * Centralizes endpoint paths so tests never hardcode URLs directly,
 * and gives us one place to change behavior (headers, retries, etc.)
 * for every test that talks to JSONPlaceholder.
 */
export class ApiClient {
  constructor(private readonly request: APIRequestContext) {}

  // ---- Posts ----
  getPosts(): Promise<APIResponse> {
    return this.request.get('/posts');
  }

  getPost(id: number | string): Promise<APIResponse> {
    return this.request.get(`/posts/${id}`);
  }

  getPostsByUser(userId: number): Promise<APIResponse> {
    return this.request.get('/posts', { params: { userId: String(userId) } });
  }

  createPost(payload: Record<string, unknown>): Promise<APIResponse> {
    return this.request.post('/posts', { data: payload });
  }

  updatePost(id: number, payload: Record<string, unknown>): Promise<APIResponse> {
    return this.request.put(`/posts/${id}`, { data: payload });
  }

  patchPost(id: number, payload: Record<string, unknown>): Promise<APIResponse> {
    return this.request.patch(`/posts/${id}`, { data: payload });
  }

  deletePost(id: number): Promise<APIResponse> {
    return this.request.delete(`/posts/${id}`);
  }

  // ---- Comments ----
  getCommentsForPostNested(postId: number): Promise<APIResponse> {
    return this.request.get(`/posts/${postId}/comments`);
  }

  getCommentsForPostQuery(postId: number): Promise<APIResponse> {
    return this.request.get('/comments', { params: { postId: String(postId) } });
  }

  // ---- Users ----
  getUsers(): Promise<APIResponse> {
    return this.request.get('/users');
  }

  getUser(id: number | string): Promise<APIResponse> {
    return this.request.get(`/users/${id}`);
  }

  // ---- Todos ----
  getTodos(): Promise<APIResponse> {
    return this.request.get('/todos');
  }

  getTodo(id: number | string): Promise<APIResponse> {
    return this.request.get(`/todos/${id}`);
  }

  // ---- Negative-testing helper ----
  getInvalidEndpoint(): Promise<APIResponse> {
    return this.request.get('/invalid-endpoint');
  }
}
