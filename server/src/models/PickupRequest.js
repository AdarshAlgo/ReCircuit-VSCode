import mongoose from 'mongoose';

export const PICKUP_STATUSES = [
  'pending',
  'accepted',
  'rejected',
  'scheduled',
  'collected',
  'processed',
  'cancelled',
];

// Allowed transitions definition for validation
export const ALLOWED_STATUS_TRANSITIONS = {
  pending: ['accepted', 'rejected', 'cancelled'],
  accepted: ['scheduled', 'rejected', 'cancelled'],
  scheduled: ['collected', 'cancelled'],
  collected: ['processed'],
  processed: [],
  rejected: [],
  cancelled: [],
};

const ItemSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1'],
    },
    estimatedWeightKg: {
      type: Number,
      required: true,
      min: [0.01, 'Estimated weight must be greater than 0'],
    },
  },
  { _id: false }
);

const PickupRequestSchema = new mongoose.Schema(
  {
    citizenId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Citizen reference is required'],
      index: true,
    },
    centerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Center',
      required: [true, 'Center reference is required'],
      index: true,
    },
    items: {
      type: [ItemSchema],
      validate: {
        validator: function (val) {
          return Array.isArray(val) && val.length > 0;
        },
        message: 'At least one e-waste item is required',
      },
    },
    pickupLocation: {
      address: {
        street: { type: String, required: true, trim: true },
        city: { type: String, required: true, trim: true },
        state: { type: String, required: true, trim: true },
        postalCode: { type: String, required: true, trim: true },
        formatted: { type: String, trim: true },
      },
      location: {
        type: {
          type: String,
          enum: ['Point'],
          default: 'Point',
        },
        coordinates: {
          type: [Number], // [longitude, latitude]
          required: [true, 'Pickup coordinates [longitude, latitude] are required'],
          validate: {
            validator: function (val) {
              return (
                Array.isArray(val) &&
                val.length === 2 &&
                val[0] >= -180 &&
                val[0] <= 180 &&
                val[1] >= -90 &&
                val[1] <= 90
              );
            },
            message: 'Invalid GeoJSON Point coordinates for pickup location',
          },
        },
      },
    },
    preferredDate: {
      type: Date,
      required: [true, 'Preferred pickup date is required'],
    },
    status: {
      type: String,
      enum: PICKUP_STATUSES,
      default: 'pending',
      index: true,
    },
    batchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PickupBatch',
      default: null,
      index: true,
    },
    actualWeightKg: {
      type: Number,
      min: [0, 'Actual weight cannot be negative'],
      default: null,
    },
    notes: {
      type: String,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
      trim: true,
    },
    statusHistory: [
      {
        status: { type: String, enum: PICKUP_STATUSES, required: true },
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        note: { type: String, trim: true, default: '' },
        changedAt: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  }
);

PickupRequestSchema.index({ status: 1, centerId: 1 });
PickupRequestSchema.index({ citizenId: 1, createdAt: -1 });
PickupRequestSchema.index({ centerId: 1, createdAt: -1 });

export const PickupRequest = mongoose.model('PickupRequest', PickupRequestSchema);
