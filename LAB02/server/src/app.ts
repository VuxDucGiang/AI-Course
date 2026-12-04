import 'dotenv/config';
import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import { requestsRouter } from './routes/requests.js';

export const app = express();

const allowedOrigin = process.env.CORS_ORIGIN ?? 'http://localhost:5173';

app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

app.use(cors({ origin: [allowedOrigin] }));
app.use(express.json({ limit: '16kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/requests', requestsRouter);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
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
  console.error('Unhandled server error');
  res.status(500).json({ error: 'Internal server error' });
});
