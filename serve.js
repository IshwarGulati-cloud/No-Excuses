const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css' };
const PORT = 3000;

http.createServer((req, res) => {
  const clean = decodeURIComponent((req.url || '/').split('?')[0]);
  const rel = clean === '/' ? 'bouquet.html' : clean.replace(/^\/+/, '');
  const full = path.resolve(__dirname, rel);
  const root = path.resolve(__dirname) + path.sep;
  if (!full.startsWith(root) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    res.writeHead(404); res.end('Not found'); return;
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream' });
  fs.createReadStream(full).pipe(res);
}).listen(PORT, '0.0.0.0', () => {
  const ips = Object.values(os.networkInterfaces()).flat().filter(i => i.family === 'IPv4' && !i.internal).map(i => i.address);
  console.log(`Local:   http://localhost:${PORT}/bouquet.html`);
  if (ips[0]) console.log(`Network: http://${ips[0]}:${PORT}/bouquet.html (shareable on same Wi-Fi)`);
});
