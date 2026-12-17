import { Router } from 'express';
import * as adminController from '../controllers/adminController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { verifyCenterSchema } from '../validators/schemas.js';

const router = Router();

router.use(authenticate);
router.use(authorizeRoles('admin'));

router.get('/centers', adminController.getAdminCenters);
router.patch('/centers/:id/verify', validate(verifyCenterSchema), adminController.verifyCenter);
router.get('/users', adminController.getUsers);
router.get('/audit-logs', adminController.getAuditLogs);
router.get('/pickups', adminController.getAllPickups);
router.get('/db/overview', adminController.getDatabaseOverview);
router.get('/db/collection/:name', adminController.getCollectionData);

export default router;
