const { spawn } = require('child_process');
const path = require('path');
const readline = require('readline');

function openBouquet(input) {
  const clean = input.trim();
  if (!clean) {
    console.log('Please enter at least one flower (e.g. "sunflower, 4 red rose, 2 pink tulip, babys breath").');
    process.exitCode = 1;
    return;
  }
  const fileUrl = 'file:///' + path.resolve(__dirname, 'bouquet.html').replace(/\\/g, '/') + '?flowers=' + encodeURIComponent(clean);
  console.log(`Opening custom bouquet: ${clean}`);
  spawn('cmd', ['/c', 'start', '', fileUrl], { detached: true, stdio: 'ignore' }).unref();
}

const arg = process.argv.slice(2).join(' ');
if (arg) openBouquet(arg);
else {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  rl.question('Enter flowers for bouquet (e.g. sunflower, 4 red rose, babys breath): ', ans => {
    rl.close();
    openBouquet(ans);
  });
}
