import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const HOST = (process.env.HOST || '0.0.0.0').trim() || '0.0.0.0';
const DIST_DIR = path.resolve(__dirname, 'dist');
const INDEX_HTML_PATH = path.join(DIST_DIR, 'index.html');

const STATIC_ASSET_EXTS = new Set([
  '.js',
  '.mjs',
  '.css',
  '.map',
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.svg',
  '.ico',
  '.woff',
  '.woff2',
  '.ttf',
  '.json',
  '.txt',
  '.xml',
]);

function parseAllowedOrigins(raw: string | undefined): Set<string> {
  return new Set(
    String(raw || '')
      .split(',')
      .map((entry) => entry.trim().replace(/\/+$/, ''))
      .filter(Boolean)
  );
}

const allowedOrigins = parseAllowedOrigins(process.env.ALLOWED_ORIGINS || process.env.APP_URL);
const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use((req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  // Allow Firebase signInWithPopup / OAuth popups to close cleanly on custom domains
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');

  const requestOrigin = String(req.headers.origin || '').trim().replace(/\/+$/, '');
  if (requestOrigin && (allowedOrigins.has('*') || allowedOrigins.has(requestOrigin))) {
    res.setHeader('Access-Control-Allow-Origin', requestOrigin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,HEAD,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  }

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    app: 'rentmojo',
    environment: process.env.NODE_ENV || 'production',
    distReady: fs.existsSync(INDEX_HTML_PATH),
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API route not found' });
});

// Cache hashed Vite chunks immutably for 1 year
app.use(
  '/assets',
  express.static(path.join(DIST_DIR, 'assets'), {
    fallthrough: true,
    maxAge: '365d',
    immutable: true,
  })
);

// Serve other built public files (favicon, catalog/uploaded static assets)
app.use(
  express.static(DIST_DIR, {
    index: false,
    fallthrough: true,
    maxAge: '7d',
  })
);

// SPA fallback for /admin, /chat-panel, /product/*, /checkout, /wishlist, etc.
app.get('*', (req: Request, res: Response) => {
  const ext = path.extname(req.path).toLowerCase();
  if (ext && STATIC_ASSET_EXTS.has(ext)) {
    res.status(404).type('text/plain').send('Asset not found');
    return;
  }

  if (!fs.existsSync(INDEX_HTML_PATH)) {
    res
      .status(503)
      .type('text/plain')
      .send('Production bundle not found in dist/. Run "npm run build" first.');
    return;
  }

  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.sendFile(INDEX_HTML_PATH);
});

const server = app.listen(PORT, HOST, () => {
  console.log(
    `[Rentmojo Server] Listening on http://${HOST}:${PORT} (${process.env.NODE_ENV || 'production'})`
  );
});

function shutdown(signal: string) {
  console.log(`[Rentmojo Server] Received ${signal}, closing gracefully...`);
  server.close(() => {
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 5000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
