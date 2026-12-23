import { createServer } from 'node:http';
import { createReadStream, existsSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
const root = process.cwd();
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  const relativePath = pathname.replace(/^\/+/, '');
  const assetPath = resolve(root, relativePath);
  const isPublicAsset = ['styles.css', 'app.js', 'invitation.js', 'favicon.svg'].includes(relativePath)
    || (relativePath.startsWith('assets/') && assetPath.startsWith(resolve(root, 'assets') + sep));
  if (pathname !== '/' && pathname !== '/index.html' && !isPublicAsset) {
    response.writeHead(404).end('Not found');
    return;
  }
  const file = resolve(root, `.${pathname === '/' ? '/index.html' : pathname}`);
  if (!file.startsWith(root + sep) || !existsSync(file)) { response.writeHead(404).end('Not found'); return; }
  response.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
  createReadStream(file).pipe(response);
}).listen(4173, '127.0.0.1');
