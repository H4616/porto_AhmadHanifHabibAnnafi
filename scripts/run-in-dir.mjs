import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = fs.realpathSync.native(path.resolve(SCRIPT_DIR, '..'));

function resolveCanonicalDir(relDir) {
  return fs.realpathSync.native(path.resolve(ROOT_DIR, relDir));
}

function runNpmInDir(relDir, npmArgs) {
  const canonicalDir = resolveCanonicalDir(relDir);
  process.chdir(canonicalDir);

  const env = {
    ...process.env,
    INIT_CWD: canonicalDir,
  };
  if ('PWD' in env) {
    env.PWD = canonicalDir;
  }

  const npmExecPath = process.env.npm_execpath;
  let result;

  if (npmExecPath && /\.(?:c|m)?js$/i.test(npmExecPath) && fs.existsSync(npmExecPath)) {
    result = spawnSync(process.execPath, [npmExecPath, ...npmArgs], {
      cwd: canonicalDir,
      env,
      stdio: 'inherit',
    });
  } else if (process.platform === 'win32') {
    const comSpec = process.env.ComSpec || 'cmd.exe';
    result = spawnSync(comSpec, ['/d', '/s', '/c', 'npm', ...npmArgs], {
      cwd: canonicalDir,
      env,
      stdio: 'inherit',
    });
  } else {
    result = spawnSync('npm', npmArgs, {
      cwd: canonicalDir,
      env,
      stdio: 'inherit',
    });
  }

  if (result.error) {
    console.error(`[run-in-dir] Failed in ${canonicalDir}:`, result.error.message);
    process.exit(1);
  }
  if (typeof result.status === 'number' && result.status !== 0) {
    process.exit(result.status);
  }
  if (result.signal) {
    process.exit(1);
  }
}

const args = process.argv.slice(2);
if (args.length < 2) {
  console.error(
    'Usage:\n  node scripts/run-in-dir.mjs <dir> <npm-args...>\n  node scripts/run-in-dir.mjs --each <dir1,dir2,...> <npm-args...>'
  );
  process.exit(1);
}

if (args[0] === '--each') {
  if (args.length < 3) {
    console.error('Usage: node scripts/run-in-dir.mjs --each <dir1,dir2,...> <npm-args...>');
    process.exit(1);
  }
  const dirs = args[1]
    .split(',')
    .map((d) => d.trim())
    .filter(Boolean);
  const npmArgs = args.slice(2);

  for (const dir of dirs) {
    runNpmInDir(dir, npmArgs);
  }
} else {
  const [targetDir, ...npmArgs] = args;
  runNpmInDir(targetDir, npmArgs);
}
