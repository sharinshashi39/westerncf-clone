const { spawn } = require('child_process');

const [cmd] = process.argv.slice(2);
if (!cmd) {
  console.error('Usage: node scripts/run-both.js dev|start');
  process.exit(1);
}

const backend = spawn('npm', ['--prefix', 'backend', 'run', cmd], {
  stdio: 'inherit',
  shell: true,
});
const frontend = spawn('npm', ['--prefix', 'frontend/western-cf', 'run', cmd], {
  stdio: 'inherit',
  shell: true,
});

process.on('SIGINT', () => {
  backend.kill();
  frontend.kill();
  process.exit();
});
process.on('SIGTERM', () => {
  backend.kill();
  frontend.kill();
  process.exit();
});
