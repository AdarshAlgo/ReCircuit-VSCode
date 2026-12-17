import mongoose from 'mongoose';

export const BATCH_STATUSES = ['draft', 'planned', 'in_progress', 'completed', 'cancelled'];

const PickupBatchSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      default: function () {
        return `Batch-${new Date().toISOString().slice(0, 10)}-${Math.floor(1000 + Math.random() * 9000)}`;
      },
    },
    centerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Center',
      required: [true, 'Center reference is required'],
      index: true,
    },
    requestIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PickupRequest',
      },
    ],
    status: {
      type: String,
      enum: BATCH_STATUSES,
      default: 'draft',
      index: true,
    },
    scheduledAt: {
      type: Date,
      default: null,
    },
    routeProvider: {
      type: String,
      default: 'osrm',
    },
    orderedRequestIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PickupRequest',
      },
    ],
    routeDistanceMeters: {
      type: Number,
      default: 0,
      min: 0,
    },
    routeDurationSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },
    originalDistanceMeters: {
      type: Number,
      default: 0,
      min: 0,
    },
    originalDurationSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },
    reductionPercent: {
      type: Number,
      default: 0,
    },
    routeGeometry: {
      type: mongoose.Schema.Types.Mixed, // GeoJSON LineString coordinates [[lon, lat], ...] or encoded polyline
      default: null,
    },
    routeGeneratedAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      maxlength: 500,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

PickupBatchSchema.index({ centerId: 1, status: 1 });
PickupBatchSchema.index({ centerId: 1, createdAt: -1 });

export const PickupBatch = mongoose.model('PickupBatch', PickupBatchSchema);
