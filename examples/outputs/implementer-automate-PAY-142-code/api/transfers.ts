import { APIRequestContext, APIResponse } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { env } from '../config/env';
import { send } from './send';
import { data } from '../data/testData';

export type TransferBody = {
  sourceAccountId?: unknown; beneficiaryId?: unknown; amount?: unknown; currency?: unknown; otp?: unknown; note?: unknown;
};

// REQ-BASE from the PAY-142 design, with the QA values (see report: Data mapping).
export function reqBase(overrides: TransferBody = {}): TransferBody {
  return {
    sourceAccountId: data.accounts.current.id,
    beneficiaryId: data.beneficiaries.ben1.id,
    amount: 100.0,
    currency: 'EGP',
    otp: data.otp.valid,
    ...overrides,
  };
}

export class TransfersApi {
  constructor(private request: APIRequestContext) {}

  // POST /api/v1/transfers. authorization: full header value, or null to send no Authorization header.
  async create(body: TransferBody, opts: { authorization: string | null; idempotencyKey?: string }): Promise<APIResponse> {
    const headers: Record<string, string> = { 'Idempotency-Key': opts.idempotencyKey ?? randomUUID() };
    if (opts.authorization !== null) headers.Authorization = opts.authorization;
    return send(this.request, 'POST', `${env.apiUrl}/api/v1/transfers`, { headers, data: body });
  }

  // POST /api/v1/transfers/preview: same body minus otp; returns the summary or an error.
  async preview(body: TransferBody, token: string): Promise<APIResponse> {
    const { otp: _otp, ...rest } = body;
    return send(this.request, 'POST', `${env.apiUrl}/api/v1/transfers/preview`, { headers: { Authorization: `Bearer ${token}` }, data: rest });
  }
}
