import { APIRequestContext, expect } from '@playwright/test';
import { env } from '../config/env';
import { send } from './send';

// QA-only test hook: POST /api/test/reset resets all data. The user confirmed QA is the team's own to reset.
export async function resetTestData(request: APIRequestContext): Promise<void> {
  if (env.name !== 'qa') throw new Error(`Reset hook is allowed only in QA, not "${env.name}"`);
  const res = await send(request, 'POST', `${env.apiUrl}/api/test/reset`);
  expect(res.status(), 'POST /api/test/reset').toBe(200);
}
