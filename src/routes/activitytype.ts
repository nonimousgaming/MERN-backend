import { Router } from 'express';
import {
  getActivityTypes,
  createActivityType
} from '../controllers/activityTypeController';
import { requireAuth } from '../middleware/requireAuth';

const router = Router();

router.use(requireAuth);

// GET all
router.get('/', getActivityTypes);

// // GET using id
// router.get('/:id', getActivity);

// POST
router.post('/', createActivityType);

// // DELETE
// router.delete('/:id', deleteActivity);

// // UPDATE
// router.patch('/:id', patchActivity);

export default router;