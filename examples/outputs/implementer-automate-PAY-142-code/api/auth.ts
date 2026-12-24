import { APIRequestContext, expect } from '@playwright/test';
import { env } from '../config/env';
import { send } from './send';

// Signs in through POST /api/login and returns the bearer token. The token stays in memory only.
export async function apiLogin(request: APIRequestContext): Promise<string> {
  const res = await send(request, 'POST', `${env.apiUrl}/api/login`, { data: { username: env.user, password: env.password } });
  expect(res.status(), 'API sign-in for TEST_USER').toBe(200);
  const { token } = await res.json();
  expect(token, 'sign-in returns a token').toBeTruthy();
  return token;
}
