import type { Request, Response } from 'express';
import { ActivityType } from '../models/ActivityType';

export const getActivityTypes = async (_req: Request, res: Response): Promise<void> => {
  const types = await ActivityType.find()
    .sort({ sortOrder: 1, name: 1 })
    .select('_id name slug unitType');

  res.status(200).json(types);
};

function toSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const createActivityType = async (req: Request, res: Response): Promise<void> => {
  const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  if (!rawName) {
    res.status(400).json({ error: 'Name is required' });
    return;
  }

  const rawSlug = typeof req.body?.slug === 'string' ? req.body.slug : rawName;
  const slug = toSlug(rawSlug);
  if (!slug) {
    res.status(400).json({ error: 'Valid slug or name is required' });
    return;
  }

  const sortOrder =
    typeof req.body?.sortOrder === 'number' && Number.isFinite(req.body.sortOrder)
      ? req.body.sortOrder
      : 0;
  
  const unitType =
    typeof req.body?.unitType === 'number' && Number.isFinite(req.body.unitType)
      ? req.body.unitType
      : 0;

  try {
    const activityType = await ActivityType.create({
      name: rawName,
      slug,
      sortOrder,
      unitType
    });

    res.status(201).json(activityType);
  } catch (err: unknown) {
    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      (err as { code?: number }).code === 11000
    ) {
      res.status(409).json({ error: 'An activity type with that name or slug already exists' });
      return;
    }

    throw err;
  }
};