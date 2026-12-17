import { Router } from 'express';
import * as pickupController from '../controllers/pickupController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createPickupSchema, cancelPickupSchema } from '../validators/schemas.js';

const router = Router();

router.use(authenticate);

// Citizen routes
router.post(
  '/',
  authorizeRoles('citizen', 'admin'),
  validate(createPickupSchema),
  pickupController.createPickup
);

router.get(
  '/my',
  authorizeRoles('citizen', 'admin'),
  pickupController.getMyPickups
);

router.get(
  '/:id',
  pickupController.getPickupById
);

router.patch(
  '/:id/cancel',
  authorizeRoles('citizen', 'admin'),
  validate(cancelPickupSchema),
  pickupController.cancelPickup
);

export default router;
