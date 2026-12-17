import mongoose from 'mongoose';

export const NOTIFICATION_TYPES = [
  'REQUEST_CREATED',
  'REQUEST_ACCEPTED',
  'REQUEST_REJECTED',
  'REQUEST_SCHEDULED',
  'REQUEST_COLLECTED',
  'REQUEST_PROCESSED',
  'REQUEST_CANCELLED',
  'BATCH_CREATED',
  'BATCH_STARTED',
  'BATCH_COMPLETED',
  'CENTER_VERIFIED',
  'CENTER_REJECTED',
  'SYSTEM_ALERT',
];

const NotificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Recipient user reference is required'],
      index: true,
    },
    type: {
      type: String,
      enum: NOTIFICATION_TYPES,
      default: 'SYSTEM_ALERT',
    },
    title: {
      type: String,
      trim: true,
      default: 'Notification',
    },
    message: {
      type: String,
      required: [true, 'Notification message is required'],
      trim: true,
      maxlength: [500, 'Notification cannot exceed 500 characters'],
    },
    relatedRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PickupRequest',
      default: null,
    },
    readAt: {
      type: Date,
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: false,
  }
);

NotificationSchema.index({ userId: 1, readAt: 1, createdAt: -1 });

export const Notification = mongoose.model('Notification', NotificationSchema);
