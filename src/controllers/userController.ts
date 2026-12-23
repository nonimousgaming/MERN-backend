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
  res.status(200).json({ _id: user._id, email: user.email, token });
};

