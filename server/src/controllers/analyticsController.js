import * as analyticsService from '../services/analyticsService.js';
import { Center } from '../models/Center.js';
import { BadRequestError } from '../utils/errors.js';

export const getCitizenAnalytics = async (req, res, next) => {
  try {
    const analytics = await analyticsService.getCitizenAnalytics(req.user._id);

    res.status(200).json({
      success: true,
      data: analytics,
    });
  } catch (err) {
    next(err);
  }
};

export const getCenterAnalytics = async (req, res, next) => {
  try {
    let centerId = req.user.centerId;
    if (!centerId) {
      const center = await Center.findOne({ ownerUserId: req.user._id });
      if (!center) {
        throw new BadRequestError('No collection center associated with your user account');
      }
      centerId = center._id;
    }

    const analytics = await analyticsService.getCenterAnalytics(centerId);

    res.status(200).json({
      success: true,
      data: analytics,
    });
  } catch (err) {
    next(err);
  }
};

export const getAdminAnalytics = async (req, res, next) => {
  try {
    const analytics = await analyticsService.getAdminAnalytics();

    res.status(200).json({
      success: true,
      data: analytics,
    });
  } catch (err) {
    next(err);
  }
};
