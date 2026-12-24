// Typed access to the environment's test data. Case keys (ACC-A-CUR, BEN-A-01, ...) map to these values;
// the mapping is listed in the run report.
import qa from './qa.json';
import { env } from '../config/env';

const byEnv: Record<string, typeof qa> = { qa };
export const data = byEnv[env.name] ?? (() => { throw new Error(`No test data for TEST_ENV "${env.name}"`); })();
