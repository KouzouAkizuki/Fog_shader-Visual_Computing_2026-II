/**
 * Wrapper para `npm test` en Windows.
 */
import { spawn } from 'node:child_process';
import process from 'node:process';

const cwd = process.cwd();
const isWindows = process.platform === 'win32';
const drive = cwd[0];
const needsUppercaseDrive = isWindows && drive === drive.toLowerCase() && /[a-z]/.test(drive);

let execCwd = cwd;
if (needsUppercaseDrive) {
  execCwd = drive.toUpperCase() + cwd.slice(1);
}

const child = spawn(process.execPath, ['node_modules/vitest/vitest.mjs', 'run', ...process.argv.slice(2)], {
  cwd: execCwd,
  stdio: 'inherit',
  shell: false,
});

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 1);
});