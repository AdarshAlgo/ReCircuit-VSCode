import { PickupRequest, ALLOWED_STATUS_TRANSITIONS } from '../models/PickupRequest.js';
import { Center } from '../models/Center.js';
import { User } from '../models/User.js';
import {
  NotFoundError,
  ForbiddenError,
  BadRequestError,
  UnprocessableError,
} from '../utils/errors.js';
import { createNotification } from './notificationService.js';
import { logAudit } from './auditService.js';

export const createPickupRequest = async (citizenId, data) => {
  const { centerId, items, pickupLocation, preferredDate, notes } = data;

  // Verify center exists, is verified and active
  const center = await Center.findById(centerId);
  if (!center || center.verificationStatus !== 'verified' || !center.isActive) {
    throw new BadRequestError('Selected collection center is not active or verified for public pickups');
  }

  // Format address if needed
  if (!pickupLocation.address.formatted) {
    pickupLocation.address.formatted = `${pickupLocation.address.street}, ${pickupLocation.address.city}, ${pickupLocation.address.state} ${pickupLocation.address.postalCode}`;
  }

  const pickup = await PickupRequest.create({
    citizenId,
    centerId,
    items,
    pickupLocation,
    preferredDate: new Date(preferredDate),
    notes,
    status: 'pending',
    statusHistory: [
      {
        status: 'pending',
        changedBy: citizenId,
        note: 'Pickup request submitted by citizen',
        changedAt: new Date(),
      },
    ],
  });

  // Notify center operator
  await createNotification({
    userId: center.ownerUserId,
    type: 'REQUEST_CREATED',
    title: 'New Pickup Request',
    message: `New pickup request received for ${items.length} item(s) scheduled on ${new Date(preferredDate).toLocaleDateString()}.`,
    relatedRequestId: pickup._id,
  });

  await logAudit({
    actorUserId: citizenId,
    action: 'PICKUP_REQUEST_CREATED',
    entityType: 'PickupRequest',
    entityId: pickup._id.toString(),
    newValue: { status: 'pending', centerId: center._id },
  });

  return pickup.populate(['centerId', 'citizenId']);
};

export const getCitizenPickups = async (citizenId, { status, page = 1, limit = 10 } = {}) => {
  const query = { citizenId };
  if (status) {
    query.status = status;
  }

  const skip = (Math.max(1, parseInt(page, 10)) - 1) * parseInt(limit, 10);
  const total = await PickupRequest.countDocuments(query);
  const pickups = await PickupRequest.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit, 10))
    .populate('centerId', 'name address contactPhone location');

  return {
    pickups,
    pagination: {
      total,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      pages: Math.ceil(total / limit),
    },
  };
};

export const getCenterPickups = async (centerId, { status, unassignedOnly, page = 1, limit = 20 } = {}) => {
  const query = { centerId };
  if (status) {
    query.status = status;
  }
  if (unassignedOnly === 'true' || unassignedOnly === true) {
    query.batchId = null;
    query.status = { $in: ['accepted', 'scheduled'] };
  }

  const skip = (Math.max(1, parseInt(page, 10)) - 1) * parseInt(limit, 10);
  const total = await PickupRequest.countDocuments(query);
  const pickups = await PickupRequest.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit, 10))
    .populate('citizenId', 'name email phone')
    .populate('batchId', 'name status');

  return {
    pickups,
    pagination: {
      total,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      pages: Math.ceil(total / limit),
    },
  };
};

export const getPickupById = async (pickupId, user) => {
  const pickup = await PickupRequest.findById(pickupId)
    .populate('citizenId', 'name email phone')
    .populate('centerId', 'name address contactPhone location')
    .populate('statusHistory.changedBy', 'name role')
    .populate('batchId', 'name status routeDistanceMeters routeDurationSeconds');

  if (!pickup) {
    throw new NotFoundError('Pickup request not found');
  }

  // Enforce object-level access control
  const isCitizenOwner = pickup.citizenId._id.toString() === user._id.toString();
  const isCenterOwner =
    user.role === 'center' &&
    user.centerId &&
    pickup.centerId._id.toString() === user.centerId.toString();
  const isAdmin = user.role === 'admin';

  if (!isCitizenOwner && !isCenterOwner && !isAdmin) {
    throw new ForbiddenError('You are not authorized to view this pickup request');
  }

  return pickup;
};

export const updatePickupStatus = async (pickupId, actorUser, { status, actualWeightKg, note = '' }) => {
  const pickup = await PickupRequest.findById(pickupId).populate('centerId');
  if (!pickup) {
    throw new NotFoundError('Pickup request not found');
  }

  // Authorization check: only assigned center or admin
  const isCenterOwner =
    actorUser.role === 'center' &&
    actorUser.centerId &&
    pickup.centerId._id.toString() === actorUser.centerId.toString();
  const isAdmin = actorUser.role === 'admin';

  if (!isCenterOwner && !isAdmin) {
    throw new ForbiddenError('You are not authorized to update status for this center’s pickup request');
  }

  // Status transition validation
  const allowedNext = ALLOWED_STATUS_TRANSITIONS[pickup.status] || [];
  if (!allowedNext.includes(status)) {
    throw new UnprocessableError(
      `Cannot transition pickup request from '${pickup.status}' to '${status}'. Allowed transitions: ${allowedNext.join(', ') || 'none (terminal state)'}`,
      'INVALID_PICKUP_STATE'
    );
  }

  const previousStatus = pickup.status;
  pickup.status = status;

  if (actualWeightKg !== undefined && actualWeightKg !== null) {
    pickup.actualWeightKg = parseFloat(actualWeightKg);
  }

  pickup.statusHistory.push({
    status,
    changedBy: actorUser._id,
    note: note || `Status updated to ${status}`,
    changedAt: new Date(),
  });

  await pickup.save();

  // Create citizen notification
  const statusTitles = {
    accepted: 'Pickup Request Accepted',
    rejected: 'Pickup Request Rejected',
    scheduled: 'Pickup Scheduled for Route',
    collected: 'E-Waste Collected Successfully',
    processed: 'E-Waste Recycling Processed',
    cancelled: 'Pickup Request Cancelled',
  };

  const statusMessages = {
    accepted: `Your pickup request has been accepted by ${pickup.centerId.name}. It will be scheduled for collection.`,
    rejected: `Your pickup request was rejected by ${pickup.centerId.name}. Reason: ${note || 'Capacity/category mismatch'}`,
    scheduled: `Your pickup is scheduled for an upcoming collection route.`,
    collected: `Your e-waste was successfully collected! Recorded weight: ${pickup.actualWeightKg ? `${pickup.actualWeightKg} kg` : 'standard weight'}.`,
    processed: `Your collected items have been safely processed and recycled according to environmental protocols.`,
    cancelled: `Pickup request #${pickup._id.toString().slice(-6)} was cancelled.`,
  };

  await createNotification({
    userId: pickup.citizenId,
    type: `REQUEST_${status.toUpperCase()}`,
    title: statusTitles[status] || 'Pickup Status Updated',
    message: statusMessages[status] || `Your request status changed to ${status}.`,
    relatedRequestId: pickup._id,
  });

  await logAudit({
    actorUserId: actorUser._id,
    action: 'PICKUP_STATUS_UPDATED',
    entityType: 'PickupRequest',
    entityId: pickup._id.toString(),
    previousValue: { status: previousStatus },
    newValue: { status, actualWeightKg: pickup.actualWeightKg, note },
  });

  return pickup.populate(['citizenId', 'centerId']);
};

export const cancelPickupRequest = async (pickupId, citizenId, note = 'Cancelled by citizen') => {
  const pickup = await PickupRequest.findById(pickupId).populate('centerId');
  if (!pickup) {
    throw new NotFoundError('Pickup request not found');
  }

  // Verify ownership
  if (pickup.citizenId.toString() !== citizenId.toString()) {
    throw new ForbiddenError('You can only cancel your own pickup requests');
  }

  // Cancellation eligibility check
  const cancellableStatuses = ['pending', 'accepted', 'scheduled'];
  if (!cancellableStatuses.includes(pickup.status)) {
    throw new UnprocessableError(
      `Cannot cancel pickup in '${pickup.status}' status. Only pending, accepted, or scheduled requests can be cancelled.`,
      'INVALID_PICKUP_STATE'
    );
  }

  const previousStatus = pickup.status;
  pickup.status = 'cancelled';
  pickup.statusHistory.push({
    status: 'cancelled',
    changedBy: citizenId,
    note,
    changedAt: new Date(),
  });

  await pickup.save();

  // Notify center
  await createNotification({
    userId: pickup.centerId.ownerUserId,
    type: 'REQUEST_CANCELLED',
    title: 'Pickup Request Cancelled by Citizen',
    message: `Pickup request #${pickup._id.toString().slice(-6)} was cancelled by the citizen: "${note}".`,
    relatedRequestId: pickup._id,
  });

  await logAudit({
    actorUserId: citizenId,
    action: 'PICKUP_CANCELLED',
    entityType: 'PickupRequest',
    entityId: pickup._id.toString(),
    previousValue: { status: previousStatus },
    newValue: { status: 'cancelled', note },
  });

  return pickup;
};
