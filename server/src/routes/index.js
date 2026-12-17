import { Router } from 'express';
import authRoutes from './authRoutes.js';
import centerRoutes from './centerRoutes.js';
import pickupRoutes from './pickupRoutes.js';
import centerPickupRoutes from './centerPickupRoutes.js';
import batchRoutes from './batchRoutes.js';
import analyticsRoutes from './analyticsRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import adminRoutes from './adminRoutes.js';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'ReCircuit API',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/centers', centerRoutes);
router.use('/pickups', pickupRoutes);
router.use('/center/pickups', centerPickupRoutes);
router.use('/batches', batchRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/notifications', notificationRoutes);
router.use('/admin', adminRoutes);

export default router;
