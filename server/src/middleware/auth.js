import { verifyToken } from '../utils/jwt.js';
import { User } from '../models/User.js';
import { Center } from '../models/Center.js';
import { UnauthorizedError, ForbiddenError } from '../utils/errors.js';

export const authenticate = async (req, res, next) => {
  try {
    let token = null;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return next(new UnauthorizedError('Authentication token is missing'));
    }

    const decoded = verifyToken(token);
    if (!decoded || !decoded.id) {
      return next(new UnauthorizedError('Invalid or expired authentication token'));
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      return next(new UnauthorizedError('User account not found'));
    }

    if (!user.isActive) {
      return next(new ForbiddenError('User account is inactive. Please contact support.'));
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new ForbiddenError(
          `User role '${req.user.role}' is not authorized to access this resource`
        )
      );
    }

    next();
  };
};

export const requireVerifiedCenter = async (req, res, next) => {
  try {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }

    // Admins bypass center verification requirement
    if (req.user.role === 'admin') {
      return next();
    }

    if (req.user.role !== 'center') {
      return next(new ForbiddenError('Only collection center operators can perform this action'));
    }

    // Find the center associated with this user
    let center = null;
    if (req.user.centerId) {
      center = await Center.findById(req.user.centerId);
    } else {
      center = await Center.findOne({ ownerUserId: req.user._id });
    }

    if (!center) {
      return next(new ForbiddenError('No collection center profile associated with this account. Please complete onboarding.'));
    }

    if (center.verificationStatus !== 'verified') {
      return next(
        new ForbiddenError(
          `Collection center is not verified yet (current status: ${center.verificationStatus}). Operational actions are restricted until admin approval.`
        )
      );
    }

    if (!center.isActive) {
      return next(new ForbiddenError('Collection center is currently deactivated.'));
    }

    req.center = center;
    next();
  } catch (err) {
    next(err);
  }
};
