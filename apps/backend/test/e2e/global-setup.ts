import 'dotenv/config';
import { execSync } from 'node:child_process';

/** Points the tests to `<database>_e2e`, so they never touch development data. */
export default function globalSetup() {
  const url = new URL(process.env.DATABASE_URL ?? '');
  if (!url.pathname.endsWith('_e2e')) url.pathname += '_e2e';
  process.env.DATABASE_URL = url.href;

  // Creates the database when it does not exist and applies the migrations.
  execSync('pnpm exec prisma migrate deploy', { stdio: 'pipe' });
}
