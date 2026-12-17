import { PickupBatch } from '../models/PickupBatch.js';
import { PickupRequest } from '../models/PickupRequest.js';
import { Center } from '../models/Center.js';
import {
  NotFoundError,
  ForbiddenError,
  BadRequestError,
  UnprocessableError,
} from '../utils/errors.js';
import { routingService } from './routingService.js';
import { logAudit } from './auditService.js';
import { createNotification } from './notificationService.js';

export const createPickupBatch = async (centerId, user, { name, requestIds, scheduledAt, notes = '' }) => {
  const center = await Center.findById(centerId);
  if (!center) {
    throw new NotFoundError('Collection center not found');
  }

  // Verify ownership
  if (user.role !== 'admin' && center.ownerUserId.toString() !== user._id.toString()) {
    throw new ForbiddenError('You can only create batches for your own collection center');
  }

  if (!requestIds || requestIds.length === 0) {
    throw new BadRequestError('At least one pickup request is required to create a batch');
  }

  // Fetch the selected requests and validate eligibility
  const requests = await PickupRequest.find({
    _id: { $in: requestIds },
  });

  if (requests.length !== requestIds.length) {
    throw new BadRequestError('One or more selected pickup request IDs were not found');
  }

  // Check each request: must belong to this center, must be accepted/scheduled, and must not belong to an active batch
  for (const req of requests) {
    if (req.centerId.toString() !== centerId.toString()) {
      throw new ForbiddenError(`Request #${req._id.toString().slice(-6)} belongs to another collection center`);
    }

    if (!['accepted', 'scheduled'].includes(req.status)) {
      throw new UnprocessableError(
        `Request #${req._id.toString().slice(-6)} is in '${req.status}' state and is not eligible for batching (must be accepted or scheduled)`,
        'INVALID_REQUEST_STATE'
      );
    }

    if (req.batchId) {
      const activeBatch = await PickupBatch.findOne({
        _id: req.batchId,
        status: { $in: ['draft', 'planned', 'in_progress'] },
      });
      if (activeBatch) {
        throw new BadRequestError(
          `Request #${req._id.toString().slice(-6)} is already assigned to active batch "${activeBatch.name}"`
        );
      }
    }
  }

  const batch = await PickupBatch.create({
    name: name || undefined,
    centerId,
    requestIds,
    status: 'draft',
    scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
    notes,
  });

  // Assign batchId to the pickup requests and transition status to 'scheduled' if 'accepted'
  for (const req of requests) {
    req.batchId = batch._id;
    if (req.status === 'accepted') {
      req.status = 'scheduled';
      req.statusHistory.push({
        status: 'scheduled',
        changedBy: user._id,
        note: `Assigned to batch "${batch.name}"`,
        changedAt: new Date(),
      });
    }
    await req.save();
  }

  await logAudit({
    actorUserId: user._id,
    action: 'BATCH_CREATED',
    entityType: 'PickupBatch',
    entityId: batch._id.toString(),
    newValue: { name: batch.name, stopCount: requestIds.length },
  });

  return batch.populate('requestIds');
};

export const listCenterBatches = async (centerId, { status, page = 1, limit = 20 } = {}) => {
  const query = { centerId };
  if (status) {
    query.status = status;
  }

  const skip = (Math.max(1, parseInt(page, 10)) - 1) * parseInt(limit, 10);
  const total = await PickupBatch.countDocuments(query);
  const batches = await PickupBatch.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit, 10))
    .populate('requestIds', 'items pickupLocation preferredDate status actualWeightKg');

  return {
    batches,
    pagination: {
      total,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      pages: Math.ceil(total / limit),
    },
  };
};

export const getBatchById = async (batchId, user) => {
  const batch = await PickupBatch.findById(batchId)
    .populate({
      path: 'requestIds',
      populate: { path: 'citizenId', select: 'name email phone' },
    })
    .populate({
      path: 'orderedRequestIds',
      populate: { path: 'citizenId', select: 'name email phone' },
    })
    .populate('centerId', 'name address location contactPhone');

  if (!batch) {
    throw new NotFoundError('Pickup batch not found');
  }

  if (
    user.role !== 'admin' &&
    (!user.centerId || batch.centerId._id.toString() !== user.centerId.toString())
  ) {
    throw new ForbiddenError('You are not authorized to view this batch');
  }

  return batch;
};

export const updateBatchRequests = async (batchId, user, { requestIds }) => {
  const batch = await PickupBatch.findById(batchId);
  if (!batch) {
    throw new NotFoundError('Pickup batch not found');
  }

  if (
    user.role !== 'admin' &&
    (!user.centerId || batch.centerId.toString() !== user.centerId.toString())
  ) {
    throw new ForbiddenError('You are not authorized to modify this batch');
  }

  if (batch.status === 'completed' || batch.status === 'cancelled') {
    throw new UnprocessableError(`Cannot modify requests of a ${batch.status} batch`);
  }

  // Remove batch assignment from removed requests
  const oldIds = batch.requestIds.map((id) => id.toString());
  const removedIds = oldIds.filter((id) => !requestIds.includes(id));
  const addedIds = requestIds.filter((id) => !oldIds.includes(id));

  if (removedIds.length > 0) {
    await PickupRequest.updateMany(
      { _id: { $in: removedIds }, batchId: batch._id },
      { $set: { batchId: null } }
    );
  }

  if (addedIds.length > 0) {
    const newRequests = await PickupRequest.find({ _id: { $in: addedIds } });
    for (const req of newRequests) {
      if (req.centerId.toString() !== batch.centerId.toString()) {
        throw new ForbiddenError(`Request #${req._id.toString().slice(-6)} belongs to another center`);
      }
      req.batchId = batch._id;
      if (req.status === 'accepted') {
        req.status = 'scheduled';
      }
      await req.save();
    }
  }

  batch.requestIds = requestIds;
  // Invalidate previous route optimization since stops changed
  batch.orderedRequestIds = [];
  batch.routeGeometry = null;
  batch.routeDistanceMeters = 0;
  batch.routeDurationSeconds = 0;
  batch.status = 'draft';
  await batch.save();

  await logAudit({
    actorUserId: user._id,
    action: 'BATCH_REQUESTS_UPDATED',
    entityType: 'PickupBatch',
    entityId: batch._id.toString(),
    newValue: { requestIds },
  });

  return batch.populate('requestIds');
};

export const optimizeBatchRoute = async (batchId, user) => {
  const batch = await PickupBatch.findById(batchId)
    .populate('centerId')
    .populate('requestIds');

  if (!batch) {
    throw new NotFoundError('Pickup batch not found');
  }

  if (
    user.role !== 'admin' &&
    (!user.centerId || batch.centerId._id.toString() !== user.centerId.toString())
  ) {
    throw new ForbiddenError('You are not authorized to optimize routes for this center');
  }

  if (batch.requestIds.length === 0) {
    throw new BadRequestError('Batch has no pickup requests to route');
  }

  const depotCenter = batch.centerId;
  const stops = batch.requestIds.map((req) => ({
    requestId: req._id,
    coordinates: req.pickupLocation.location.coordinates,
    address: req.pickupLocation.address.formatted || req.pickupLocation.address.street,
    items: req.items,
  }));

  // Run road routing optimization via RoutingService
  const plan = await routingService.planAndOptimizeBatchRoute(depotCenter, stops);

  // Update batch document with calculation metrics
  batch.orderedRequestIds = plan.orderedRequestIds;
  batch.routeDistanceMeters = plan.optimizedOrder.distanceMeters;
  batch.routeDurationSeconds = plan.optimizedOrder.durationSeconds;
  batch.originalDistanceMeters = plan.originalOrder.distanceMeters;
  batch.originalDurationSeconds = plan.originalOrder.durationSeconds;
  batch.reductionPercent = plan.reductionPercent;
  batch.routeGeometry = plan.optimizedOrder.geometry;
  batch.routeGeneratedAt = plan.routeGeneratedAt;
  batch.routeProvider = plan.routeProvider;
  batch.status = 'planned';

  await batch.save();

  await logAudit({
    actorUserId: user._id,
    action: 'BATCH_ROUTE_OPTIMIZED',
    entityType: 'PickupBatch',
    entityId: batch._id.toString(),
    newValue: {
      routeDistanceMeters: batch.routeDistanceMeters,
      routeDurationSeconds: batch.routeDurationSeconds,
      reductionPercent: batch.reductionPercent,
      provider: batch.routeProvider,
    },
  });

  return {
    batchId: batch._id,
    status: batch.status,
    orderedRequestIds: batch.orderedRequestIds,
    routeDistanceMeters: batch.routeDistanceMeters,
    routeDurationSeconds: batch.routeDurationSeconds,
    originalDistanceMeters: batch.originalDistanceMeters,
    originalDurationSeconds: batch.originalDurationSeconds,
    reductionPercent: batch.reductionPercent,
    routeGeometry: batch.routeGeometry,
    routeProvider: batch.routeProvider,
    routeGeneratedAt: batch.routeGeneratedAt,
    warning: plan.warning,
    batch,
  };
};

export const startBatch = async (batchId, user) => {
  const batch = await PickupBatch.findById(batchId);
  if (!batch) {
    throw new NotFoundError('Pickup batch not found');
  }

  if (
    user.role !== 'admin' &&
    (!user.centerId || batch.centerId.toString() !== user.centerId.toString())
  ) {
    throw new ForbiddenError('You are not authorized to start this batch');
  }

  if (!['draft', 'planned'].includes(batch.status)) {
    throw new UnprocessableError(`Batch cannot be started from '${batch.status}' status`);
  }

  batch.status = 'in_progress';
  await batch.save();

  await logAudit({
    actorUserId: user._id,
    action: 'BATCH_STARTED',
    entityType: 'PickupBatch',
    entityId: batch._id.toString(),
  });

  return batch;
};

export const completeBatch = async (batchId, user) => {
  const batch = await PickupBatch.findById(batchId).populate('requestIds');
  if (!batch) {
    throw new NotFoundError('Pickup batch not found');
  }

  if (
    user.role !== 'admin' &&
    (!user.centerId || batch.centerId.toString() !== user.centerId.toString())
  ) {
    throw new ForbiddenError('You are not authorized to complete this batch');
  }

  batch.status = 'completed';
  batch.completedAt = new Date();
  await batch.save();

  await logAudit({
    actorUserId: user._id,
    action: 'BATCH_COMPLETED',
    entityType: 'PickupBatch',
    entityId: batch._id.toString(),
  });

  return batch;
};
