import * as centerService from '../services/centerService.js';
import { User } from '../models/User.js';
import { Center } from '../models/Center.js';
import { AuditLog } from '../models/AuditLog.js';
import { PickupRequest } from '../models/PickupRequest.js';
import { PickupBatch } from '../models/PickupBatch.js';
import { Notification } from '../models/Notification.js';
import mongoose from 'mongoose';

const collectionsMap = {
  users: { model: User, label: 'Users', description: 'User accounts (Citizens, Centers, Admins)' },
  centers: { model: Center, label: 'Collection Centers', description: 'Verified & Pending E-Waste Collection Facilities' },
  pickuprequests: { model: PickupRequest, label: 'Pickup Requests', description: 'Citizen electronics collection requests & status history' },
  pickupbatches: { model: PickupBatch, label: 'Pickup Batches', description: 'Collection batches & road-optimized circuits' },
  notifications: { model: Notification, label: 'Notifications', description: 'In-app dispatches & status alerts' },
  auditlogs: { model: AuditLog, label: 'Audit Logs', description: 'Immutable system operation trail' },
};

export const getAdminCenters = async (req, res, next) => {
  try {
    const { status, search, page, limit } = req.query;
    const result = await centerService.adminListAllCenters({ status, search, page, limit });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

export const verifyCenter = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    const center = await centerService.adminVerifyCenter(req.params.id, req.user, { status, notes });

    res.status(200).json({
      success: true,
      message: `Center status successfully updated to '${status}'`,
      data: { center },
    });
  } catch (err) {
    next(err);
  }
};

export const getUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const query = {};

    if (role) {
      query.role = role;
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Math.max(1, parseInt(page, 10)) - 1) * parseInt(limit, 10);
    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10))
      .populate('centerId', 'name verificationStatus');

    res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          total,
          page: parseInt(page, 10),
          limit: parseInt(limit, 10),
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getAuditLogs = async (req, res, next) => {
  try {
    const { action, entityType, page = 1, limit = 20 } = req.query;
    const query = {};

    if (action) {
      query.action = action;
    }
    if (entityType) {
      query.entityType = entityType;
    }

    const skip = (Math.max(1, parseInt(page, 10)) - 1) * parseInt(limit, 10);
    const total = await AuditLog.countDocuments(query);
    const logs = await AuditLog.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10))
      .populate('actorUserId', 'name email role');

    res.status(200).json({
      success: true,
      data: {
        logs,
        pagination: {
          total,
          page: parseInt(page, 10),
          limit: parseInt(limit, 10),
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getAllPickups = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;

    const skip = (Math.max(1, parseInt(page, 10)) - 1) * parseInt(limit, 10);
    const total = await PickupRequest.countDocuments(query);
    const pickups = await PickupRequest.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10))
      .populate('citizenId', 'name email phone')
      .populate('centerId', 'name address');

    res.status(200).json({
      success: true,
      data: {
        pickups,
        pagination: {
          total,
          page: parseInt(page, 10),
          limit: parseInt(limit, 10),
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getDatabaseOverview = async (req, res, next) => {
  try {
    const collections = await Promise.all(
      Object.entries(collectionsMap).map(async ([key, info]) => {
        const count = await info.model.countDocuments();
        return {
          id: key,
          label: info.label,
          description: info.description,
          documentCount: count,
        };
      })
    );

    const dbStats = {
      databaseName: mongoose.connection.name || 'recircuit',
      host: mongoose.connection.host || '127.0.0.1',
      port: mongoose.connection.port || 27017,
      readyState: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    };

    res.status(200).json({
      success: true,
      data: {
        stats: dbStats,
        collections,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getCollectionData = async (req, res, next) => {
  try {
    const { name } = req.params;
    const { search, page = 1, limit = 50 } = req.query;

    const collectionInfo = collectionsMap[name.toLowerCase()];
    if (!collectionInfo) {
      return res.status(404).json({
        success: false,
        message: `Collection '${name}' not found. Available collections: ${Object.keys(collectionsMap).join(', ')}`,
      });
    }

    const Model = collectionInfo.model;
    const query = {};

    const skip = (Math.max(1, parseInt(page, 10)) - 1) * parseInt(limit, 10);
    const total = await Model.countDocuments(query);
    const documents = await Model.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10))
      .lean();

    // Sanitize any password hash
    const sanitizedDocs = documents.map((doc) => {
      if (doc.passwordHash) delete doc.passwordHash;
      return doc;
    });

    res.status(200).json({
      success: true,
      data: {
        collection: {
          id: name,
          label: collectionInfo.label,
          description: collectionInfo.description,
        },
        documents: sanitizedDocs,
        pagination: {
          total,
          page: parseInt(page, 10),
          limit: parseInt(limit, 10),
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (err) {
    next(err);
  }
};
