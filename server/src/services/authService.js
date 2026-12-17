import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Center } from '../models/Center.js';
import { signToken } from '../utils/jwt.js';
import { BadRequestError, UnauthorizedError, ConflictError } from '../utils/errors.js';
import { logAudit } from './auditService.js';

export const registerUser = async ({ name, email, password, phone = '', role = 'citizen' }, ipAddress = '') => {
  // Enforce security rule: Admin accounts cannot be self-registered
  if (role === 'admin') {
    throw new BadRequestError('Admin registration is not permitted via public registration endpoint');
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new ConflictError('An account with this email address already exists');
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role,
    phone: phone.trim(),
    isActive: true,
  });

  const token = signToken({ id: user._id, role: user.role });

  await logAudit({
    actorUserId: user._id,
    action: 'AUTH_REGISTER',
    entityType: 'User',
    entityId: user._id.toString(),
    newValue: { email: user.email, role: user.role, name: user.name },
    ipAddress,
  });

  return {
    user: user.toJSON(),
    token,
  };
};

export const loginUser = async ({ email, password }, ipAddress = '') => {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    throw new UnauthorizedError('Invalid email or password');
  }

  if (!user.isActive) {
    throw new UnauthorizedError('Account has been deactivated. Please contact support.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new UnauthorizedError('Invalid email or password');
  }

  // If user is center role and centerId is not attached, look it up
  let centerProfile = null;
  if (user.role === 'center') {
    centerProfile = await Center.findOne({ ownerUserId: user._id });
    if (centerProfile && !user.centerId) {
      user.centerId = centerProfile._id;
      await user.save();
    }
  }

  const token = signToken({ id: user._id, role: user.role });

  await logAudit({
    actorUserId: user._id,
    action: 'AUTH_LOGIN',
    entityType: 'User',
    entityId: user._id.toString(),
    newValue: { email: user.email },
    ipAddress,
  });

  const userJson = user.toJSON();
  if (centerProfile) {
    userJson.center = {
      _id: centerProfile._id,
      name: centerProfile.name,
      verificationStatus: centerProfile.verificationStatus,
      isActive: centerProfile.isActive,
    };
  }

  return {
    user: userJson,
    token,
  };
};

export const getMe = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new UnauthorizedError('User not found');
  }

  const userJson = user.toJSON();
  if (user.role === 'center') {
    const centerProfile = await Center.findOne({ ownerUserId: user._id });
    if (centerProfile) {
      userJson.center = centerProfile;
    }
  }

  return userJson;
};
