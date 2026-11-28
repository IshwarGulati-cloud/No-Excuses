const { spawn } = require('child_process');
const path = require('path');
const readline = require('readline');

const FLOWERS = {
  lily: 'lilies.html',
  lilies: 'lilies.html',
  orchid: 'orchid.html',
  orchids: 'orchid.html',
  'red rose': 'red-rose.html',
  'white rose': 'white-rose.html',
  'pink rose': 'pink-rose.html',
  sunflower: 'sunflower.html',
  sunflowers: 'sunflower.html',
};

function openFlower(input) {
  const key = input.trim().toLowerCase().replace(/[-_]+/g, ' ').replace(/\s+/g, ' ');
  const rel = FLOWERS[key];
  if (!rel) {
    console.log(`Unknown flower: "${input}". Available: lily, orchid, red rose, white rose, pink rose, sunflower`);
    process.exitCode = 1;
    return;
  }
  const fullPath = path.resolve(__dirname, rel);
  console.log(`Opening ${key} -> ${fullPath}`);
  spawn('cmd', ['/c', 'start', '', fullPath], { detached: true, stdio: 'ignore' }).unref();
}

const arg = process.argv.slice(2).join(' ');
if (arg) {
  openFlower(arg);
} else {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  rl.question('Enter flower name (lily, orchid, red rose, white rose, pink rose, sunflower): ', ans => {
    rl.close();
    openFlower(ans);
  });
}
