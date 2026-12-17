import * as centerService from '../services/centerService.js';

export const getVerifiedCenters = async (req, res, next) => {
  try {
    const { search, category, city, page, limit } = req.query;
    const result = await centerService.listVerifiedCenters({ search, category, city, page, limit });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

export const getNearbyCenters = async (req, res, next) => {
  try {
    const { longitude, latitude, maxDistanceKm, category } = req.query;
    const centers = await centerService.findNearbyCenters({
      longitude,
      latitude,
      maxDistanceKm,
      category,
    });

    res.status(200).json({
      success: true,
      count: centers.length,
      data: { centers },
    });
  } catch (err) {
    next(err);
  }
};

export const getCenterById = async (req, res, next) => {
  try {
    const center = await centerService.getCenterById(req.params.id, req.user);

    res.status(200).json({
      success: true,
      data: { center },
    });
  } catch (err) {
    next(err);
  }
};

export const createCenter = async (req, res, next) => {
  try {
    const center = await centerService.createCenterProfile(req.user._id, req.body);

    res.status(201).json({
      success: true,
      message: 'Collection center profile created and submitted for verification',
      data: { center },
    });
  } catch (err) {
    next(err);
  }
};

export const updateCenter = async (req, res, next) => {
  try {
    const center = await centerService.updateCenterProfile(req.params.id, req.user, req.body);

    res.status(200).json({
      success: true,
      message: 'Collection center profile updated successfully',
      data: { center },
    });
  } catch (err) {
    next(err);
  }
};
