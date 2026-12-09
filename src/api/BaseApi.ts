import { APIRequestContext, APIResponse, expect } from '@playwright/test';
import { z } from 'zod';
import { env } from '../config/env';

type RequestOptions = {
  params?: Record<string, string | number | boolean>;
  data?: unknown;
  headers?: Record<string, string>;
};

/**
 * Thin wrapper over Playwright's APIRequestContext.
 * - Always targets env.apiUrl, so API clients work inside UI tests too (where baseURL is the web app).
 * - Methods return the raw APIResponse so tests can assert on status codes, including negative cases.
 * - parse() validates the body against a zod schema and returns a fully typed object.
 */
export abstract class BaseApi {
  constructor(
    protected readonly request: APIRequestContext,
    protected token?: string,
  ) {}

  withToken(token: string): this {
    this.token = token;
    return this;
  }

  protected headers(extra?: Record<string, string>): Record<string, string> {
    return {
      Accept: 'application/json',
      ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
      ...extra,
    };
  }

  private url(path: string): string {
    return `${env.apiUrl}${path.startsWith('/') ? path : `/${path}`}`;
  }

  protected get(path: string, opts: RequestOptions = {}): Promise<APIResponse> {
    return this.request.get(this.url(path), { params: opts.params, headers: this.headers(opts.headers) });
  }

  protected post(path: string, opts: RequestOptions = {}): Promise<APIResponse> {
    return this.request.post(this.url(path), {
      params: opts.params,
      data: opts.data,
      headers: this.headers(opts.headers),
    });
  }

  protected put(path: string, opts: RequestOptions = {}): Promise<APIResponse> {
    return this.request.put(this.url(path), { data: opts.data, headers: this.headers(opts.headers) });
  }

  protected delete(path: string, opts: RequestOptions = {}): Promise<APIResponse> {
    return this.request.delete(this.url(path), { headers: this.headers(opts.headers) });
  }

  /** Assert the status, then validate and type the JSON body against a schema. */
  static async parse<T extends z.ZodType>(res: APIResponse, schema: T, expectedStatus = 200): Promise<z.infer<T>> {
    const body = await res.text();
    expect(res.status(), `Unexpected status for ${res.url()}\nBody: ${body.slice(0, 500)}`).toBe(expectedStatus);
    const result = schema.safeParse(JSON.parse(body));
    if (!result.success) {
      throw new Error(`Schema validation failed for ${res.url()}:\n${z.prettifyError(result.error)}`);
    }
    return result.data;
  }
}
