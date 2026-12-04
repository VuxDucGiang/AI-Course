import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import { requestsRouter } from './routes/requests.js';
import { checkDatabaseHealth } from './services/request-service.js';

export const app = express();

const allowedOrigin = process.env.CORS_ORIGIN ?? 'http://localhost:5173';

app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

// Structured JSON request logging (one line per request, Pino-compatible levels)
app.use((req, res, next) => {
  const requestId = req.header('x-request-id') ?? randomUUID();
  const start = Date.now();
  res.setHeader('x-request-id', requestId);
  res.locals.requestId = requestId;

  res.on('finish', () => {
    if (process.env.NODE_ENV === 'test' || process.env.VITEST) return;
    console.log(
      JSON.stringify({
        level: res.statusCode >= 500 ? 50 : 30,
        time: new Date().toISOString(),
        requestId,
        method: req.method,
        path: req.originalUrl,
        status: res.statusCode,
        durationMs: Date.now() - start,
      })
    );
  });

  next();
});

app.use(cors({ origin: [allowedOrigin] }));
app.use(express.json({ limit: '16kb' }));

app.get('/health', async (_req, res) => {
  const dbOk = await checkDatabaseHealth();
  if (!dbOk) {
    res.status(503).json({ status: 'error', db: 'unreachable' });
    return;
  }
  res.json({ status: 'ok', db: 'ok' });
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/requests', requestsRouter);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const requestId = typeof res.locals.requestId === 'string' ? res.locals.requestId : randomUUID();

  if (err && typeof err === 'object' && 'type' in err) {
    const errType = (err as { type?: string }).type;
    if (errType === 'entity.parse.failed') {
      res.status(400).json({ error: 'Invalid JSON payload' });
      return;
    }
    if (errType === 'entity.too.large') {
      res.status(413).json({ error: 'Payload too large' });
      return;
    }
  }

  console.error(
    JSON.stringify({
      level: 50,
      time: new Date().toISOString(),
      requestId,
      message: err instanceof Error ? err.message : 'Unhandled server error',
      stack: err instanceof Error ? err.stack : undefined,
    })
  );
  res.status(500).json({ error: 'Internal server error', requestId });
});
