import { Router } from 'express';
import { z } from 'zod';
import {
  createRequest,
  deleteRequest,
  getRequestById,
  getRequestStats,
  listRequests,
  updateRequest,
} from '../services/request-service.js';

export const requestsRouter = Router();

const createRequestSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(100, 'Title must be at most 100 characters'),
  room: z.string().trim().min(1, 'Room is required').max(30, 'Room must be at most 30 characters'),
  description: z.string().trim().max(500, 'Description must be at most 500 characters').optional(),
});

const updateRequestSchema = z
  .object({
    title: z.string().trim().min(1, 'Title is required').max(100, 'Title must be at most 100 characters').optional(),
    room: z.string().trim().min(1, 'Room is required').max(30, 'Room must be at most 30 characters').optional(),
    description: z.string().trim().max(500, 'Description must be at most 500 characters').optional(),
    status: z.enum(['open', 'in_progress', 'resolved']).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

function parseId(rawId: string): number | null {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

const statusFilterSchema = z.enum(['open', 'in_progress', 'resolved']).optional();

requestsRouter.get('/', async (req, res, next) => {
  try {
    const rawStatus = typeof req.query.status === 'string' ? req.query.status : undefined;
    const parsedStatus = statusFilterSchema.safeParse(rawStatus);
    if (!parsedStatus.success) {
      res.status(400).json({ error: 'Invalid status filter' });
      return;
    }

    const items = await listRequests(parsedStatus.data);
    res.json(items);
  } catch (err) {
    next(err);
  }
});

requestsRouter.get('/stats', async (_req, res, next) => {
  try {
    const stats = await getRequestStats();
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

requestsRouter.get('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid request ID' });
      return;
    }

    const item = await getRequestById(id);
    if (!item) {
      res.status(404).json({ error: 'Request not found' });
      return;
    }

    res.json(item);
  } catch (err) {
    next(err);
  }
});

requestsRouter.post('/', async (req, res, next) => {
  try {
    const parsed = createRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' });
      return;
    }

    const created = await createRequest(parsed.data);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

requestsRouter.put('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid request ID' });
      return;
    }

    const parsed = updateRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' });
      return;
    }

    const updated = await updateRequest(id, parsed.data);
    if (!updated) {
      res.status(404).json({ error: 'Request not found' });
      return;
    }

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

requestsRouter.delete('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid request ID' });
      return;
    }

    const deleted = await deleteRequest(id);
    if (!deleted) {
      res.status(404).json({ error: 'Request not found' });
      return;
    }

    res.json({ deleted: true, id: deleted.id });
  } catch (err) {
    next(err);
  }
});
