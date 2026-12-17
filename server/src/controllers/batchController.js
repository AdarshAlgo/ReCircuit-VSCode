import * as batchService from '../services/batchService.js';
import { Center } from '../models/Center.js';
import { BadRequestError } from '../utils/errors.js';

const resolveUserCenterId = async (user) => {
  if (user.centerId) return user.centerId;
  const center = await Center.findOne({ ownerUserId: user._id });
  if (!center) {
    throw new BadRequestError('No collection center associated with your user account');
  }
  return center._id;
};

export const createBatch = async (req, res, next) => {
  try {
    const centerId = await resolveUserCenterId(req.user);
    const batch = await batchService.createPickupBatch(centerId, req.user, req.body);

    res.status(201).json({
      success: true,
      message: 'Pickup batch created successfully',
      data: { batch },
    });
  } catch (err) {
    next(err);
  }
};

export const getBatches = async (req, res, next) => {
  try {
    const centerId = await resolveUserCenterId(req.user);
    const { status, page, limit } = req.query;
    const result = await batchService.listCenterBatches(centerId, { status, page, limit });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

export const getBatchById = async (req, res, next) => {
  try {
    const batch = await batchService.getBatchById(req.params.id, req.user);

    res.status(200).json({
      success: true,
      data: { batch },
    });
  } catch (err) {
    next(err);
  }
};

export const updateBatchRequests = async (req, res, next) => {
  try {
    const batch = await batchService.updateBatchRequests(req.params.id, req.user, req.body);

    res.status(200).json({
      success: true,
      message: 'Batch requests updated successfully',
      data: { batch },
    });
  } catch (err) {
    next(err);
  }
};

export const optimizeRoute = async (req, res, next) => {
  try {
    const result = await batchService.optimizeBatchRoute(req.params.id, req.user);

    res.status(200).json({
      success: true,
      message: 'Route optimized successfully using road network calculations',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

export const startBatch = async (req, res, next) => {
  try {
    const batch = await batchService.startBatch(req.params.id, req.user);

    res.status(200).json({
      success: true,
      message: 'Batch marked as in progress',
      data: { batch },
    });
  } catch (err) {
    next(err);
  }
};

export const completeBatch = async (req, res, next) => {
  try {
    const batch = await batchService.completeBatch(req.params.id, req.user);

    res.status(200).json({
      success: true,
      message: 'Batch marked as completed',
      data: { batch },
    });
  } catch (err) {
    next(err);
  }
};
