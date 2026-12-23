import { Router } from 'express';
import {
  signupUser,
  loginUser,
} from '../controllers/userController';

const router = Router();

// POST Signup
router.post('/signup', signupUser);

// POST Login
router.post('/login', loginUser);

export default router;