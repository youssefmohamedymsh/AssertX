import { APIRequestContext, APIResponse } from '@playwright/test';

// Every request goes through here. When a connection fails, Playwright's error lists the request headers,
// the bearer token included, so only its first line is kept.
export async function send(request: APIRequestContext, method: string, url: string, options: object = {}): Promise<APIResponse> {
  try {
    return await request.fetch(url, { method, ...options });
  } catch (e) {
    throw new Error(`${method} ${url} got no response: ${String((e as Error).message).split('\n')[0]}`);
  }
}
