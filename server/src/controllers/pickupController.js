import * as pickupService from '../services/pickupService.js';
import { Center } from '../models/Center.js';
import { BadRequestError } from '../utils/errors.js';

export const createPickup = async (req, res, next) => {
  try {
    const pickup = await pickupService.createPickupRequest(req.user._id, req.body);

    res.status(201).json({
      success: true,
      message: 'Pickup request created successfully',
      data: { pickup },
    });
  } catch (err) {
    next(err);
  }
};

export const getMyPickups = async (req, res, next) => {
  try {
    const { status, page, limit } = req.query;
    const result = await pickupService.getCitizenPickups(req.user._id, { status, page, limit });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

export const getPickupById = async (req, res, next) => {
  try {
    const pickup = await pickupService.getPickupById(req.params.id, req.user);

    res.status(200).json({
      success: true,
      data: { pickup },
    });
  } catch (err) {
    next(err);
  }
};

export const cancelPickup = async (req, res, next) => {
  try {
    const { note } = req.body;
    const pickup = await pickupService.cancelPickupRequest(req.params.id, req.user._id, note);

    res.status(200).json({
      success: true,
      message: 'Pickup request cancelled successfully',
      data: { pickup },
    });
  } catch (err) {
    next(err);
  }
};

export const getCenterPickups = async (req, res, next) => {
  try {
    // Determine the centerId for the center operator
    let centerId = req.user.centerId;
    if (!centerId) {
      const center = await Center.findOne({ ownerUserId: req.user._id });
      if (!center) {
        throw new BadRequestError('No collection center profile found for your account');
      }
      centerId = center._id;
    }

    const { status, unassignedOnly, page, limit } = req.query;
    const result = await pickupService.getCenterPickups(centerId, {
      status,
      unassignedOnly,
      page,
      limit,
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

export const updatePickupStatus = async (req, res, next) => {
  try {
    const { status, actualWeightKg, note } = req.body;
    const pickup = await pickupService.updatePickupStatus(req.params.id, req.user, {
      status,
      actualWeightKg,
      note,
    });

    res.status(200).json({
      success: true,
      message: `Pickup status updated to '${status}'`,
      data: { pickup },
    });
  } catch (err) {
    next(err);
  }
};
