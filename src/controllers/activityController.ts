import type { Response } from 'express';
import { Types } from 'mongoose';
import type { AuthenticatedRequest } from '../middleware/requireAuth';
import { Activity } from '../models/Activity';

// Check Number
function parseNullableNumber(
  value: unknown,
  fieldName: string
): { value: number | null } | { error: string } {
  if (value === undefined || value === null || value === '') {
    return { value: null };
  }

  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return { error: `${fieldName} must be a non-negative number or null` };
  }

  return { value: parsed };
}

// GET all
export const getAllActivity = async (req: AuthenticatedRequest, res: Response) => {
  const activities = await Activity.find({ userId: req.userId }).sort({ createdAt: -1 });
  res.status(200).json(activities);
};

// GET using id
export const getActivity = async (req: AuthenticatedRequest, res: Response) => {
  const id = req.params?.id;
  if (typeof id !== 'string' || !Types.ObjectId.isValid(id)) {
    res.status(400).json({ error: 'Activity ID must be a valid string' });
    return;
  }

  const activity = await Activity.findOne({ _id: id, userId: req.userId });
  if (!activity) {
    res.status(404).json({ error: 'Activity not found' });
    return;
  }

  res.status(200).json(activity);
};

// POST
export const createActivity = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const { title, description, type, reps, distance, duration } = req.body ?? {};
  if (!title || !type) {
    res.status(400).json({ error: 'Title and type are required' });
    return;
  }

  const parsedDuration = parseNullableNumber(duration, 'duration');
  if ('error' in parsedDuration) {
    res.status(400).json({ error: parsedDuration.error });
    return;
  }

  const parsedReps = parseNullableNumber(reps, 'reps');
  if ('error' in parsedReps) {
    res.status(400).json({ error: parsedReps.error });
    return;
  }

  const parsedDistance = parseNullableNumber(distance, 'distance');
  if ('error' in parsedDistance) {
    res.status(400).json({ error: parsedDistance.error });
    return;
  }

  const activity = await Activity.create({
    userId: req.userId,
    title,
    description,
    type,
    duration: parsedDuration.value,
    reps: parsedReps.value,
    distance: parsedDistance.value,
  });

  res.status(201).json(activity);
};

// DELETE
export const deleteActivity = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const id = req.params?.id;
  if (typeof id !== 'string' || !Types.ObjectId.isValid(id)) {
    res.status(400).json({ error: 'Activity ID must be a valid string' });
    return;
  }

  const activity = await Activity.findOneAndDelete({ _id: id, userId: req.userId });
  if (!activity) {
    res.status(404).json({ error: 'Activity not found' });
    return;
  }

  res.status(200).json(activity);
};

// UPDATE
export const patchActivity = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const id = req.params?.id;
  if (typeof id !== 'string' || !Types.ObjectId.isValid(id)) {
    res.status(400).json({ error: 'Activity ID must be a valid string' });
    return;
  }

  // Whitelist updatable fields so clients cannot overwrite userId
  const updates: {
    title?: unknown;
    description?: unknown;
    type?: unknown;
    duration?: number | null;
    reps?: number | null;
    distance?: number | null;
  } = {};

  if (req.body?.title !== undefined) updates.title = req.body.title;
  if (req.body?.description !== undefined) updates.description = req.body.description;
  if (req.body?.type !== undefined) updates.type = req.body.type;

  if (req.body?.duration !== undefined) {
    const parsedDuration = parseNullableNumber(req.body.duration, 'duration');
    if ('error' in parsedDuration) {
      res.status(400).json({ error: parsedDuration.error });
      return;
    }
    updates.duration = parsedDuration.value;
  }

  if (req.body?.reps !== undefined) {
    const parsedReps = parseNullableNumber(req.body.reps, 'reps');
    if ('error' in parsedReps) {
      res.status(400).json({ error: parsedReps.error });
      return;
    }
    updates.reps = parsedReps.value;
  }

  if (req.body?.distance !== undefined) {
    const parsedDistance = parseNullableNumber(req.body.distance, 'distance');
    if ('error' in parsedDistance) {
      res.status(400).json({ error: parsedDistance.error });
      return;
    }
    updates.distance = parsedDistance.value;
  }

  const activity = await Activity.findOneAndUpdate(
    { _id: id, userId: req.userId },
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!activity) {
    res.status(404).json({ error: 'Activity not found' });
    return;
  }

  res.status(200).json(activity);
};