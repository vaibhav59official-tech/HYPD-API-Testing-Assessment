import { APIRequestContext, APIResponse } from '@playwright/test';
import reqresEnv from '../config/reqres.json';
import { getReqResProjectId } from './reqresConfig';

export interface ProductData {
  name: string;
  price: number;
  category: string;
  in_stock: boolean;
}

/**
 * Reusable ReqRes client that attaches x-api-key automatically on every call.
 * The API key is injected at construction time (from REQRES_API_KEY env var in tests).
 * Omit the key only for negative auth tests that deliberately send no/invalid credentials.
 */
export class ReqResClient {
  private readonly collectionSlug = reqresEnv.collectionSlug;

  constructor(
    private readonly request: APIRequestContext,
    private readonly apiKey?: string,
  ) {}

  private authHeaders(extra?: Record<string, string>): Record<string, string> {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...extra,
    };
    if (this.apiKey) {
      headers['x-api-key'] = this.apiKey;
      headers['X-Reqres-Env'] = reqresEnv.environment;
    }
    return headers;
  }

  private queryParams(extra?: Record<string, string>): Record<string, string> {
    const params: Record<string, string> = { ...extra };
    const projectId = getReqResProjectId();
    if (projectId) {
      params.project_id = projectId;
    }
    return params;
  }

  listProducts(page = 1): Promise<APIResponse> {
    return this.request.get(`/api/collections/${this.collectionSlug}/records`, {
      headers: this.authHeaders(),
      params: this.queryParams({ page: String(page) }),
    });
  }

  getProduct(recordId: string): Promise<APIResponse> {
    return this.request.get(`/api/collections/${this.collectionSlug}/records/${recordId}`, {
      headers: this.authHeaders(),
      params: this.queryParams(),
    });
  }

  createProduct(data: ProductData): Promise<APIResponse> {
    return this.request.post(`/api/collections/${this.collectionSlug}/records`, {
      headers: this.authHeaders(),
      params: this.queryParams(),
      data: { data },
    });
  }

  updateProduct(recordId: string, data: ProductData): Promise<APIResponse> {
    return this.request.put(`/api/collections/${this.collectionSlug}/records/${recordId}`, {
      headers: this.authHeaders(),
      params: this.queryParams(),
      data: { data },
    });
  }

  patchProduct(recordId: string, data: Partial<ProductData>): Promise<APIResponse> {
    return this.request.patch(`/api/collections/${this.collectionSlug}/records/${recordId}`, {
      headers: this.authHeaders(),
      params: this.queryParams(),
      data: { data },
    });
  }

  deleteProduct(recordId: string): Promise<APIResponse> {
    return this.request.delete(`/api/collections/${this.collectionSlug}/records/${recordId}`, {
      headers: this.authHeaders(),
      params: this.queryParams(),
    });
  }
}
