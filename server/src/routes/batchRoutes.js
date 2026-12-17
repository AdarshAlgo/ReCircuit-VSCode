import { Router } from 'express';
import * as batchController from '../controllers/batchController.js';
import { authenticate, authorizeRoles, requireVerifiedCenter } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createBatchSchema, updateBatchRequestsSchema } from '../validators/schemas.js';

const router = Router();

router.use(authenticate);
router.use(authorizeRoles('center', 'admin'));

router.post(
  '/',
  requireVerifiedCenter,
  validate(createBatchSchema),
  batchController.createBatch
);

router.get(
  '/',
  requireVerifiedCenter,
  batchController.getBatches
);

router.get(
  '/:id',
  batchController.getBatchById
);

router.patch(
  '/:id/requests',
  requireVerifiedCenter,
  validate(updateBatchRequestsSchema),
  batchController.updateBatchRequests
);

router.post(
  '/:id/optimize-route',
  requireVerifiedCenter,
  batchController.optimizeRoute
);

router.post(
  '/:id/start',
  requireVerifiedCenter,
  batchController.startBatch
);

router.post(
  '/:id/complete',
  requireVerifiedCenter,
  batchController.completeBatch
);

export default router;
