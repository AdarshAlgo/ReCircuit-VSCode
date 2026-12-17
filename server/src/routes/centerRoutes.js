import { Router } from 'express';
import * as centerController from '../controllers/centerController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createCenterSchema, updateCenterSchema } from '../validators/schemas.js';

const router = Router();

// Public routes
router.get('/', centerController.getVerifiedCenters);
router.get('/nearby', centerController.getNearbyCenters);
router.get('/:id', (req, res, next) => {
  // Optional auth: if token provided, decode it, otherwise allow public
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    return authenticate(req, res, () => centerController.getCenterById(req, res, next));
  }
  return centerController.getCenterById(req, res, next);
});

// Protected routes
router.post(
  '/',
  authenticate,
  authorizeRoles('center', 'admin'),
  validate(createCenterSchema),
  centerController.createCenter
);

router.patch(
  '/:id',
  authenticate,
  authorizeRoles('center', 'admin'),
  validate(updateCenterSchema),
  centerController.updateCenter
);

export default router;
