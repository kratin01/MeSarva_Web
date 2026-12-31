/**
 * Cross-platform mobile bundle build (Windows, macOS, Linux).
 *
 * Points the Vite bundle at https://mesarva.com/api (overridable via
 * VITE_API_URL) and skips SSR prerendering of the public SEO articles so the
 * APK/IPA ships only the lean application bundle.
 */
import { spawnSync } from 'node:child_process';

const env = {
  ...process.env,
  VITE_API_URL: (process.env.VITE_API_URL || 'https://mesarva.com/api').trim()
};

function run(command) {
  const result = spawnSync(command, { stdio: 'inherit', env, shell: true });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run('npx tsc --noEmit');
run('npx vite build');
