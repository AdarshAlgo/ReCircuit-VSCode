import mongoose from 'mongoose';
import { PickupRequest } from '../models/PickupRequest.js';
import { Center } from '../models/Center.js';
import { User } from '../models/User.js';
import { PickupBatch } from '../models/PickupBatch.js';

export const getCitizenAnalytics = async (citizenId) => {
  const citizenObjectId = new mongoose.Types.ObjectId(citizenId);

  const statusCounts = await PickupRequest.aggregate([
    { $match: { citizenId: citizenObjectId } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const countsMap = {
    total: 0,
    pending: 0,
    accepted: 0,
    scheduled: 0,
    collected: 0,
    processed: 0,
    rejected: 0,
    cancelled: 0,
  };

  statusCounts.forEach((s) => {
    if (countsMap[s._id] !== undefined) {
      countsMap[s._id] = s.count;
    }
    countsMap.total += s.count;
  });

  // Calculate actual collected weight from collected/processed requests
  const weightAgg = await PickupRequest.aggregate([
    {
      $match: {
        citizenId: citizenObjectId,
        status: { $in: ['collected', 'processed'] },
        actualWeightKg: { $ne: null },
      },
    },
    {
      $group: {
        _id: null,
        totalWeightKg: { $sum: '$actualWeightKg' },
      },
    },
  ]);

  const totalRecordedWeightKg = weightAgg.length > 0 ? Math.round(weightAgg[0].totalWeightKg * 100) / 100 : 0;

  // Items by category
  const categoryAgg = await PickupRequest.aggregate([
    { $match: { citizenId: citizenObjectId } },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.category',
        totalItems: { $sum: '$items.quantity' },
        estimatedWeight: { $sum: '$items.estimatedWeightKg' },
      },
    },
    { $sort: { totalItems: -1 } },
  ]);

  return {
    summary: {
      totalRequests: countsMap.total,
      pendingRequests: countsMap.pending,
      scheduledPickups: countsMap.scheduled + countsMap.accepted,
      completedPickups: countsMap.collected + countsMap.processed,
      totalRecordedWeightKg,
    },
    statusBreakdown: countsMap,
    categories: categoryAgg.map((c) => ({
      category: c._id,
      totalItems: c.totalItems,
      estimatedWeightKg: Math.round(c.estimatedWeight * 10) / 10,
    })),
  };
};

export const getCenterAnalytics = async (centerId) => {
  const centerObjectId = new mongoose.Types.ObjectId(centerId);

  const statusCounts = await PickupRequest.aggregate([
    { $match: { centerId: centerObjectId } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const countsMap = {
    total: 0,
    pending: 0,
    accepted: 0,
    scheduled: 0,
    collected: 0,
    processed: 0,
    rejected: 0,
    cancelled: 0,
  };

  statusCounts.forEach((s) => {
    if (countsMap[s._id] !== undefined) {
      countsMap[s._id] = s.count;
    }
    countsMap.total += s.count;
  });

  // Recorded weight
  const weightAgg = await PickupRequest.aggregate([
    {
      $match: {
        centerId: centerObjectId,
        status: { $in: ['collected', 'processed'] },
        actualWeightKg: { $ne: null },
      },
    },
    {
      $group: {
        _id: null,
        totalWeightKg: { $sum: '$actualWeightKg' },
      },
    },
  ]);
  const totalRecordedWeightKg = weightAgg.length > 0 ? Math.round(weightAgg[0].totalWeightKg * 100) / 100 : 0;

  // Batches summary
  const batchesCount = await PickupBatch.countDocuments({ centerId: centerObjectId });
  const completedBatches = await PickupBatch.countDocuments({ centerId: centerObjectId, status: 'completed' });

  // Category distribution
  const categoryAgg = await PickupRequest.aggregate([
    { $match: { centerId: centerObjectId } },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.category',
        totalItems: { $sum: '$items.quantity' },
        estimatedWeightKg: { $sum: '$items.estimatedWeightKg' },
      },
    },
    { $sort: { totalItems: -1 } },
  ]);

  // Monthly trends (past 6 months)
  const monthlyTrends = await PickupRequest.aggregate([
    { $match: { centerId: centerObjectId } },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
        },
        requestsCount: { $sum: 1 },
        collectedWeight: {
          $sum: {
            $cond: [
              { $in: ['$status', ['collected', 'processed']] },
              { $ifNull: ['$actualWeightKg', 0] },
              0,
            ],
          },
        },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
    { $limit: 6 },
  ]);

  const monthNames = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const formattedTrends = monthlyTrends.map((t) => ({
    period: `${monthNames[t._id.month]} ${t._id.year}`,
    requests: t.requestsCount,
    weightKg: Math.round(t.collectedWeight * 10) / 10,
  }));

  return {
    summary: {
      totalRequests: countsMap.total,
      pendingRequests: countsMap.pending,
      scheduledPickups: countsMap.scheduled + countsMap.accepted,
      completedPickups: countsMap.collected + countsMap.processed,
      totalRecordedWeightKg,
      totalBatches: batchesCount,
      completedBatches,
    },
    statusBreakdown: countsMap,
    categories: categoryAgg.map((c) => ({
      category: c._id,
      totalItems: c.totalItems,
      estimatedWeightKg: Math.round(c.estimatedWeightKg * 10) / 10,
    })),
    monthlyTrends: formattedTrends,
  };
};

export const getAdminAnalytics = async () => {
  const [
    totalUsers,
    totalCenters,
    verifiedCenters,
    pendingCenters,
    totalPickups,
    totalBatches,
  ] = await Promise.all([
    User.countDocuments(),
    Center.countDocuments(),
    Center.countDocuments({ verificationStatus: 'verified', isActive: true }),
    Center.countDocuments({ verificationStatus: 'pending' }),
    PickupRequest.countDocuments(),
    PickupBatch.countDocuments(),
  ]);

  // User breakdown by role
  const usersByRole = await User.aggregate([
    { $group: { _id: '$role', count: { $sum: 1 } } },
  ]);

  // Total collected weight
  const weightAgg = await PickupRequest.aggregate([
    {
      $match: {
        status: { $in: ['collected', 'processed'] },
        actualWeightKg: { $ne: null },
      },
    },
    {
      $group: {
        _id: null,
        totalWeightKg: { $sum: '$actualWeightKg' },
      },
    },
  ]);
  const totalWeightKg = weightAgg.length > 0 ? Math.round(weightAgg[0].totalWeightKg * 100) / 100 : 0;

  // Requests by status
  const requestsByStatus = await PickupRequest.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  // Categories distribution
  const categoriesAgg = await PickupRequest.aggregate([
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.category',
        count: { $sum: '$items.quantity' },
        weightKg: { $sum: '$items.estimatedWeightKg' },
      },
    },
    { $sort: { count: -1 } },
  ]);

  return {
    summary: {
      totalUsers,
      totalCenters,
      verifiedCenters,
      pendingCenters,
      totalPickups,
      totalBatches,
      totalWeightKg,
    },
    usersByRole: usersByRole.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {}),
    requestsByStatus: requestsByStatus.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {}),
    categories: categoriesAgg.map((c) => ({
      category: c._id,
      count: c.count,
      weightKg: Math.round(c.weightKg * 10) / 10,
    })),
  };
};
