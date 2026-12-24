import { APIRequestContext, expect } from '@playwright/test';
import { env } from '../config/env';
import { send } from './send';

export type Account = { id: string; name: string; type: string; availableBalance: number };
export type Beneficiary = { id: string; name: string; maskedIban: string };

export class AccountsApi {
  constructor(private request: APIRequestContext, private token: string) {}
  private get headers() { return { Authorization: `Bearer ${this.token}` }; }

  async list(): Promise<Account[]> {
    const res = await send(this.request, 'GET', `${env.apiUrl}/api/v1/accounts`, { headers: this.headers });
    expect(res.status(), 'GET /api/v1/accounts').toBe(200);
    return res.json();
  }

  async balanceOf(accountId: string): Promise<number> {
    const acc = (await this.list()).find((a) => a.id === accountId);
    if (!acc) throw new Error(`Account ${accountId} not in GET /api/v1/accounts for TEST_USER`);
    return acc.availableBalance;
  }

  async beneficiaries(): Promise<Beneficiary[]> {
    const res = await send(this.request, 'GET', `${env.apiUrl}/api/v1/beneficiaries`, { headers: this.headers });
    expect(res.status(), 'GET /api/v1/beneficiaries').toBe(200);
    return res.json();
  }
}
