import { Router } from 'express';
import * as analyticsController from '../controllers/analyticsController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/citizen', authorizeRoles('citizen', 'admin'), analyticsController.getCitizenAnalytics);
router.get('/center', authorizeRoles('center', 'admin'), analyticsController.getCenterAnalytics);
router.get('/admin', authorizeRoles('admin'), analyticsController.getAdminAnalytics);

export default router;
