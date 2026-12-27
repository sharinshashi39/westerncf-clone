const { spawn } = require('child_process');
const path = require('path');

const mode = process.argv[2] || 'dev';
const root = path.resolve(__dirname, '..');
const isWin = process.platform === 'win32';

function launch(name, cwd, script) {
  const cmd = isWin ? 'cmd.exe' : 'npm';
  const args = isWin ? ['/c', 'npm', 'run', script] : ['run', script];
  const child = spawn(cmd, args, {
    cwd,
    stdio: 'inherit',
  });
  child.on('exit', (code) => {
    if (code !== null && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });
  return child;
}

const backend = launch('backend', path.join(root, 'backend'), mode);
const frontend = launch('frontend', path.join(root, 'frontend', 'western-cf'), mode);

function shutdown() {
  backend.kill();
  frontend.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
