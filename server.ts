import express from 'express';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { createApiApp } from './server/app.ts';

dotenv.config();

async function createServer() {
  const app = createApiApp();

  // Always serve the Android APK binary with the exact Android package MIME type (never SPA HTML)
  app.get('/deutsch-amusum.apk', (req, res, next) => {
    const prodApk = path.resolve(process.cwd(), 'dist', 'deutsch-amusum.apk');
    const devApk = path.resolve(process.cwd(), 'public', 'deutsch-amusum.apk');
    const apkPath = fs.existsSync(prodApk) ? prodApk : fs.existsSync(devApk) ? devApk : null;
    if (!apkPath) {
      return next();
    }
    const stat = fs.statSync(apkPath);
    res.setHeader('Content-Type', 'application/vnd.android.package-archive');
    res.setHeader('Content-Disposition', 'attachment; filename="deutsch-amusum.apk"');
    res.setHeader('Content-Length', String(stat.size));
    res.setHeader('Cache-Control', 'public, max-age=300');
    if (req.method === 'HEAD') {
      return res.status(200).end();
    }
    return res.sendFile(apkPath);
  });

  // Serve Digital Asset Links JSON directly (never SPA HTML)
  app.get('/.well-known/assetlinks.json', (req, res, next) => {
    const prodAssetLinks = path.resolve(process.cwd(), 'dist', '.well-known', 'assetlinks.json');
    const devAssetLinks = path.resolve(process.cwd(), 'public', '.well-known', 'assetlinks.json');
    const filePath = fs.existsSync(prodAssetLinks)
      ? prodAssetLinks
      : fs.existsSync(devAssetLinks)
        ? devAssetLinks
        : null;
    if (!filePath) {
      return next();
    }
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    if (req.method === 'HEAD') {
      return res.status(200).end();
    }
    return res.sendFile(filePath);
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    // Prevent stale cached HTML or browser dev SWs from triggering Vite HMR sends while HMR is disabled
    app.get('/@vite-plugin-pwa/pwa-entry-point-loaded', (_req, res) => {
      res.setHeader('Cache-Control', 'no-store');
      res
        .type('application/javascript')
        .send('export function registerDevSW() {}\nexport default registerDevSW;\n');
    });
    app.get('/dev-sw.js', (_req, res) => {
      res.setHeader('Cache-Control', 'no-store');
      res.type('application/javascript').send(`
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
    await self.registration.unregister();
  })());
});
`);
    });
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false, watch: null },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`DEUTSCH AMUSUM server running on http://0.0.0.0:${port}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
