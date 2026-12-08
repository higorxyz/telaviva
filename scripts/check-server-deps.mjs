// Loads the packages the server pulls in at runtime as external modules, the way Vercel's functions do: through
// require(), with require() of ES modules turned off. Node 24 allows that require() locally and in CI, so a
// dependency that does it (firebase-admin 14 -> jwks-rsa 4 -> jose 6, December 2026) passes every test and the
// build, and then answers 500 on every sign-in check in production. Run by CI right after `npm ci`.
import { spawnSync } from 'node:child_process';

const MODULES = ['firebase-admin/app', 'firebase-admin/auth'];

const result = spawnSync(
  process.execPath,
  ['--no-experimental-require-module', '-e', MODULES.map((m) => `require(${JSON.stringify(m)});`).join('')],
  { encoding: 'utf8' },
);

if (result.status !== 0) {
  const reason = /ERR_REQUIRE_ESM[^\n]*/.exec(result.stderr)?.[0] ?? result.stderr.trim();
  console.error(`check:server-deps: a server dependency does not load with require() as on Vercel.\n${reason}`);
  process.exit(1);
}
console.log(`check:server-deps: ${MODULES.join(', ')} load with require() of ES modules turned off.`);
