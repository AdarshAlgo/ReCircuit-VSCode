import { AuditLog } from '../models/AuditLog.js';

const sanitizeData = (data) => {
  if (!data || typeof data !== 'object') return data;
  const clone = JSON.parse(JSON.stringify(data));
  const sensitiveKeys = ['password', 'passwordHash', 'token', 'jwt', 'secret'];

  const redact = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    for (const key of Object.keys(obj)) {
      if (sensitiveKeys.includes(key.toLowerCase())) {
        obj[key] = '[REDACTED]';
      } else if (typeof obj[key] === 'object') {
        redact(obj[key]);
      }
    }
  };

  redact(clone);
  return clone;
};

export const logAudit = async ({
  actorUserId,
  action,
  entityType,
  entityId,
  previousValue = null,
  newValue = null,
  ipAddress = '',
}) => {
  try {
    return await AuditLog.create({
      actorUserId,
      action,
      entityType,
      entityId: String(entityId),
      previousValue: sanitizeData(previousValue),
      newValue: sanitizeData(newValue),
      ipAddress,
    });
  } catch (err) {
    console.error('[AuditService] Failed to record audit log:', err.message);
    return null;
  }
};
