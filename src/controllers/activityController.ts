import type { Response } from 'express';
import { Types } from 'mongoose';
import type { AuthenticatedRequest } from '../middleware/requireAuth';
import { Activity } from '../models/Activity';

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

  const { title, description, type } = req.body ?? {};
  if (!title || !type) {
    res.status(400).json({ error: 'Title and type are required' });
    return;
  }

  const activity = await Activity.create({
    userId: req.userId,
    title,
    description,
    type,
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
  const updates: Partial<Pick<typeof req.body, 'title' | 'description' | 'type'>> = {};
  
  if (req.body?.title !== undefined) updates.title = req.body.title;
  if (req.body?.description !== undefined) updates.description = req.body.description;
  if (req.body?.type !== undefined) updates.type = req.body.type;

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