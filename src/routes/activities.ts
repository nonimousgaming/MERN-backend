import { Router } from 'express';
import {
  getAllActivity,
  getActivity,
  createActivity,
  deleteActivity,
  patchActivity,
} from '../controllers/activityController';
import { requireAuth } from '../middleware/requireAuth';

const router = Router();

router.use(requireAuth);

// GET all
router.get('/', getAllActivity);

// GET using id
router.get('/:id', getActivity);

// POST
router.post('/', createActivity);

// DELETE
router.delete('/:id', deleteActivity);

// UPDATE
router.patch('/:id', patchActivity);

export default router;