// Run the Express backend (backend/, :4000) and the Next.js app (repo root,
// :3000) together. Usage: node scripts/run-both.js dev|start
const { spawn } = require('child_process');

const [cmd] = process.argv.slice(2);
if (!['dev', 'start'].includes(cmd)) {
  console.error('Usage: node scripts/run-both.js dev|start');
  process.exit(1);
}

const children = [
  spawn('npm', ['run', cmd === 'dev' ? 'dev:backend' : 'start:backend'], {
    stdio: 'inherit',
    shell: true,
  }),
  spawn('npm', ['run', cmd === 'dev' ? 'dev:frontend' : 'start:frontend'], {
    stdio: 'inherit',
    shell: true,
  }),
];

function shutdown() {
  for (const child of children) child.kill();
  process.exit();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
