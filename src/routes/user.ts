import { Router } from 'express';
import {
  signupUser,
  loginUser,
  updateUserProfile
} from '../controllers/userController';

const router = Router();

// POST Signup
router.post('/signup', signupUser);

// POST Login
router.post('/login', loginUser);

// Patch Profile
router.patch('/profile', updateUserProfile);

export default router;