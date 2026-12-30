import { Router } from 'express';
import {
  signupUser,
  loginUser,
  updateUserProfile
} from '../controllers/userController';

import { requireAuth } from '../middleware/requireAuth';

const router = Router();

// POST Signup
router.post('/signup', signupUser);

// POST Login
router.post('/login', loginUser);

// Patch Profile
router.patch('/profile/:id', requireAuth, updateUserProfile);

export default router;