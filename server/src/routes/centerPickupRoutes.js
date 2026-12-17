import { Router } from 'express';
import * as pickupController from '../controllers/pickupController.js';
import { authenticate, authorizeRoles, requireVerifiedCenter } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { updatePickupStatusSchema } from '../validators/schemas.js';

const router = Router();

router.use(authenticate);
router.use(authorizeRoles('center', 'admin'));

router.get('/', requireVerifiedCenter, pickupController.getCenterPickups);
router.patch(
  '/:id/status',
  requireVerifiedCenter,
  validate(updatePickupStatusSchema),
  pickupController.updatePickupStatus
);

export default router;
