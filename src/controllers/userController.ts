import bcrypt from 'bcrypt';
import type { Request, Response } from 'express';
import validator from 'validator';
import { UserModel, hashPassword } from '../models/User';
import { createToken } from '../utils/jwt';

// POST sign up
export const signupUser = async (req: Request, res: Response): Promise<void> => {
  const email = req.body?.email?.trim().toLowerCase();
  const password: string | undefined = req.body?.password;

  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }

  if (!validator.isEmail(email)) {
    res.status(400).json({ error: 'Email is not valid' });
    return;
  }

  if (!validator.isStrongPassword(password)) {
    res.status(400).json({ error: 'Password is not strong enough' });
    return;
  }

  if (await UserModel.exists({ email })) {
    res.status(409).json({ error: 'Email already in use' });
    return;
  }

  try {
    const user = await UserModel.create({ email, password: await hashPassword(password) });
    res.status(201).json({ _id: user._id, email: user.email });
  } catch (err: unknown) {
    const code = (err as { code?: number; cause?: { code?: number } })?.code
      ?? (err as { cause?: { code?: number } })?.cause?.code;

    if (code === 11000) {
      res.status(409).json({ error: 'Email already in use' });
      return;
    }

    res.status(400).json({ error: err instanceof Error ? err.message : 'Signup failed' });
  }
};

export const loginUser = async (req: Request, res: Response): Promise<void> => {
  const email = req.body?.email?.trim().toLowerCase();
  const password: string | undefined = req.body?.password;

  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }

  const user = await UserModel.findOne({ email });
  if (!user) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  const token = createToken(user._id.toString());
  res.status(200).json({
      _id: user._id,
      email: user.email,
      name: user.name,
      age: user.age,
      weight: user.weight,
      token
    });
};

// PATCH /api/users/me (or PUT /api/users/profile)
export const updateUserProfile = async (req: Request, res: Response): Promise<void> => {
  const userId = (req as Request & { userId?: string }).userId ?? req.params?.id;

  if (!userId) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const updates: { name?: string; age?: number; weight?: number } = {};

  if (req.body?.name !== undefined) {
    if (typeof req.body.name !== 'string') {
      res.status(400).json({ error: 'Name must be a string' });
      return;
    }
    const trimmedName = req.body.name.trim();
    if (!trimmedName) {
      res.status(400).json({ error: 'Name cannot be empty' });
      return;
    }
    updates.name = trimmedName;
  }

  if (req.body?.age !== undefined) {
    const age = Number(req.body.age);
    if (!Number.isFinite(age) || age < 0 || age > 130) {
      res.status(400).json({ error: 'Age must be a number between 0 and 130' });
      return;
    }
    updates.age = age;
  }

  if (req.body?.weight !== undefined) {
    const weight = Number(req.body.weight);
    if (!Number.isFinite(weight) || weight < 0 || weight > 500) {
      res.status(400).json({ error: 'Weight must be a number between 0 and 500' });
      return;
    }
    updates.weight = weight;
  }

  if (Object.keys(updates).length === 0) {
    res.status(400).json({ error: 'Provide at least one field to update (name, age, weight)' });
    return;
  }

  try {
    const user = await UserModel.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.status(200).json({
      _id: user._id,
      email: user.email,
      name: user.name,
      age: user.age,
      weight: user.weight,
    });
  } catch (err: unknown) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Profile update failed' });
  }
};

