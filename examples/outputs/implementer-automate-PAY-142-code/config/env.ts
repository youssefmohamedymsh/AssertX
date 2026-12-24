// Environment config. One switch: TEST_ENV (default "qa").
// Non-secret settings live here per environment; secrets come only from process.env.
import 'dotenv/config';

type EnvSettings = { baseUrl: string };

const environments: Record<string, EnvSettings> = {
  qa: { baseUrl: 'http://localhost:4010' },
};

const name = process.env.TEST_ENV ?? 'qa';
const settings = environments[name];
if (!settings) throw new Error(`Unknown TEST_ENV "${name}". Known: ${Object.keys(environments).join(', ')}`);

function required(key: string): string {
  const v = process.env[key];
  if (!v) throw new Error(`Missing env var ${key}. See .env.example`);
  return v;
}

export const env = {
  name,
  baseUrl: process.env.BASE_URL || settings.baseUrl,
  get apiUrl(): string { return process.env.API_URL || this.baseUrl; },
  // Getters so a missing secret fails the test that needs it, not config loading.
  get user(): string { return required('TEST_USER'); },
  get password(): string { return required('TEST_PASSWORD'); },
};
