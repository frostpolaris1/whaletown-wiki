#!/usr/bin/env node
// 静态文件服务：供本机 wt-wiki 镜像容器使用（支持目录索引与 404）
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.env.SITE_ROOT || '/site';
const PORT = Number(process.env.PORT || 3100);
const HOST = process.env.HOST || '0.0.0.0';
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.woff2': 'font/woff2',
  '.map': 'application/json',
};

function safeJoin(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0]);
  const normalized = path.posix.normalize(decoded).replace(/^(\.\.(\/|$))+/, '');
  return path.join(ROOT, normalized);
}

const server = http.createServer((req, res) => {
  try {
    const urlPath = (req.url || '/').split('?')[0];
    let target = safeJoin(urlPath);
    if (!target.startsWith(ROOT)) { res.writeHead(403); res.end('Forbidden'); return; }
    const candidates = [];
    if (urlPath.endsWith('/')) {
      candidates.push(path.join(target, 'index.html'));
    } else {
      candidates.push(target);
      candidates.push(target + '/index.html');
      candidates.push(target + '.html');
    }
    let file = null;
    for (const candidate of candidates) {
      try {
        const stat = fs.statSync(candidate);
        if (stat.isFile()) { file = candidate; break; }
      } catch {}
    }
    if (!file) {
      const notFound = path.join(ROOT, '404.html');
      if (fs.existsSync(notFound)) {
        res.writeHead(404, { 'Content-Type': MIME['.html'] });
        fs.createReadStream(notFound).pipe(res);
      } else { res.writeHead(404); res.end('Not Found'); }
      return;
    }
    const ext = path.extname(file).toLowerCase();
    const isAsset = file.includes(`${path.sep}assets${path.sep}`) || ext === '.woff2';
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': isAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    });
    fs.createReadStream(file).pipe(res);
  } catch (error) {
    res.writeHead(500);
    res.end('Server Error');
  }
});

server.listen(PORT, HOST, () => {
  console.log(`WhaleTown Wiki static server listening on http://${HOST}:${PORT} (root: ${ROOT})`);
});
