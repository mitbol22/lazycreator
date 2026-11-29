import { Hono } from 'hono';
import { db } from '../database/client';
import { platforms } from '../database/schema';

export const platformsRouter = new Hono();

platformsRouter.get('/', (c) => {
  return c.json(db.select().from(platforms).all());
});
