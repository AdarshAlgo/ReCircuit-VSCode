import { Center } from '../models/Center.js';
import { User } from '../models/User.js';
import { NotFoundError, ForbiddenError, BadRequestError } from '../utils/errors.js';
import { logAudit } from './auditService.js';
import { createNotification } from './notificationService.js';

export const listVerifiedCenters = async ({ search, category, city, page = 1, limit = 20 }) => {
  const query = {
    verificationStatus: 'verified',
    isActive: true,
  };

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { 'address.city': { $regex: search, $options: 'i' } },
      { 'address.street': { $regex: search, $options: 'i' } },
      { 'address.postalCode': { $regex: search, $options: 'i' } },
    ];
  }

  if (category) {
    query.acceptedCategories = category;
  }

  if (city) {
    query['address.city'] = { $regex: city, $options: 'i' };
  }

  const skip = (Math.max(1, parseInt(page, 10)) - 1) * parseInt(limit, 10);
  const total = await Center.countDocuments(query);
  const centers = await Center.find(query)
    .sort({ name: 1 })
    .skip(skip)
    .limit(parseInt(limit, 10))
    .populate('ownerUserId', 'name email phone');

  return {
    centers,
    pagination: {
      total,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      pages: Math.ceil(total / limit),
    },
  };
};

export const findNearbyCenters = async ({ longitude, latitude, maxDistanceKm = 50, category }) => {
  const lon = parseFloat(longitude);
  const lat = parseFloat(latitude);

  if (isNaN(lon) || isNaN(lat)) {
    throw new BadRequestError('Valid longitude and latitude are required');
  }

  const maxMeters = parseFloat(maxDistanceKm) * 1000;

  const matchFilter = {
    verificationStatus: 'verified',
    isActive: true,
  };

  if (category) {
    matchFilter.acceptedCategories = category;
  }

  const centers = await Center.aggregate([
    {
      $geoNear: {
        near: {
          type: 'Point',
          coordinates: [lon, lat],
        },
        distanceField: 'distanceMeters',
        maxDistance: maxMeters,
        spherical: true,
        query: matchFilter,
      },
    },
    {
      $addFields: {
        distanceKm: { $round: [{ $divide: ['$distanceMeters', 1000] }, 2] },
      },
    },
    {
      $sort: { distanceMeters: 1 },
    },
  ]);

  return centers;
};

export const getCenterById = async (id, requestingUser = null) => {
  const center = await Center.findById(id).populate('ownerUserId', 'name email phone');
  if (!center) {
    throw new NotFoundError('Collection center not found');
  }

  // If center is not verified, only owner or admin can view details
  if (center.verificationStatus !== 'verified') {
    if (
      !requestingUser ||
      (requestingUser.role !== 'admin' &&
        center.ownerUserId._id.toString() !== requestingUser._id.toString())
    ) {
      throw new NotFoundError('Collection center not found or pending verification');
    }
  }

  return center;
};

export const createCenterProfile = async (userId, centerData) => {
  // Check if user already owns a center
  const existing = await Center.findOne({ ownerUserId: userId });
  if (existing) {
    throw new BadRequestError('User already has a registered collection center profile');
  }

  const center = await Center.create({
    ...centerData,
    ownerUserId: userId,
    verificationStatus: 'pending',
    isActive: true,
  });

  // Link center to user
  await User.findByIdAndUpdate(userId, { centerId: center._id });

  await logAudit({
    actorUserId: userId,
    action: 'CENTER_PROFILE_CREATED',
    entityType: 'Center',
    entityId: center._id.toString(),
    newValue: { name: center.name, verificationStatus: center.verificationStatus },
  });

  return center;
};

export const updateCenterProfile = async (centerId, user, updateData) => {
  const center = await Center.findById(centerId);
  if (!center) {
    throw new NotFoundError('Collection center not found');
  }

  // Authorization check: only owner or admin can update
  if (user.role !== 'admin' && center.ownerUserId.toString() !== user._id.toString()) {
    throw new ForbiddenError('You are not authorized to update this collection center');
  }

  // Prevent centers from self-verifying
  if (user.role !== 'admin' && ('verificationStatus' in updateData || 'verificationNotes' in updateData)) {
    delete updateData.verificationStatus;
    delete updateData.verificationNotes;
  }

  const previousValue = center.toObject();
  Object.assign(center, updateData);
  await center.save();

  await logAudit({
    actorUserId: user._id,
    action: 'CENTER_PROFILE_UPDATED',
    entityType: 'Center',
    entityId: center._id.toString(),
    previousValue,
    newValue: center.toObject(),
  });

  return center;
};

export const adminVerifyCenter = async (centerId, adminUser, { status, notes = '' }) => {
  const center = await Center.findById(centerId).populate('ownerUserId');
  if (!center) {
    throw new NotFoundError('Collection center not found');
  }

  const previousStatus = center.verificationStatus;
  center.verificationStatus = status;
  center.verificationNotes = notes;
  await center.save();

  await logAudit({
    actorUserId: adminUser._id,
    action: `CENTER_${status.toUpperCase()}`,
    entityType: 'Center',
    entityId: center._id.toString(),
    previousValue: { verificationStatus: previousStatus },
    newValue: { verificationStatus: status, verificationNotes: notes },
  });

  // Send notification to center owner
  await createNotification({
    userId: center.ownerUserId._id,
    type: status === 'verified' ? 'CENTER_VERIFIED' : 'CENTER_REJECTED',
    title: status === 'verified' ? 'Center Application Approved' : 'Center Application Rejected',
    message:
      status === 'verified'
        ? `Congratulations! Your collection center "${center.name}" has been verified and is now live on the public map.`
        : `Your collection center application for "${center.name}" was rejected. Reason: ${notes || 'Not specified'}`,
  });

  return center;
};

export const adminListAllCenters = async ({ status, search, page = 1, limit = 20 }) => {
  const query = {};
  if (status) {
    query.verificationStatus = status;
  }
  if (search) {
    query.name = { $regex: search, $options: 'i' };
  }

  const skip = (Math.max(1, parseInt(page, 10)) - 1) * parseInt(limit, 10);
  const total = await Center.countDocuments(query);
  const centers = await Center.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit, 10))
    .populate('ownerUserId', 'name email phone');

  return {
    centers,
    pagination: {
      total,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      pages: Math.ceil(total / limit),
    },
  };
};
