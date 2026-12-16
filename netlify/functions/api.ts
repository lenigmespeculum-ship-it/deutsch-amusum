import dotenv from 'dotenv';
import serverless from 'serverless-http';
import { createApiApp } from '../../server/app.ts';

dotenv.config();

function normalizeNetlifyApiUrl(rawUrl: string): string {
  const qIndex = rawUrl.indexOf('?');
  const rawPath = qIndex === -1 ? rawUrl : rawUrl.slice(0, qIndex);
  const query = qIndex === -1 ? '' : rawUrl.slice(qIndex);

  let pathname = rawPath || '/';
  if (pathname.startsWith('/.netlify/functions/api')) {
    pathname = pathname.slice('/.netlify/functions/api'.length) || '/';
  }
  if (pathname !== '/api' && !pathname.startsWith('/api/')) {
    pathname = pathname === '/' ? '/api' : `/api${pathname.startsWith('/') ? '' : '/'}${pathname}`;
  }

  return `${pathname}${query}`;
}

const app = createApiApp();

// JSON 404 for unknown /api/* routes inside the serverless function
app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

export const handler = serverless(app, {
  request(req: { url?: string }) {
    if (typeof req.url === 'string') {
      req.url = normalizeNetlifyApiUrl(req.url);
    }
  },
});
