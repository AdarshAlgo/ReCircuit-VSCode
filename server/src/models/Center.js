import mongoose from 'mongoose';

const CenterSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Center name is required'],
      trim: true,
      maxlength: [150, 'Name cannot exceed 150 characters'],
    },
    ownerUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner user reference is required'],
    },
    address: {
      street: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      postalCode: { type: String, required: true, trim: true },
      country: { type: String, default: 'India', trim: true },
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
        required: [true, 'Coordinates [longitude, latitude] are required'],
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
          message: 'Invalid GeoJSON Point coordinates [longitude, latitude]',
        },
      },
    },
    acceptedCategories: {
      type: [String],
      default: ['laptops', 'smartphones', 'batteries', 'peripherals', 'cables_chargers'],
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
    verificationNotes: {
      type: String,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    contactPhone: {
      type: String,
      trim: true,
      default: '',
    },
    serviceRadiusKm: {
      type: Number,
      default: 25,
      min: [1, 'Service radius must be at least 1 km'],
      max: [500, 'Service radius cannot exceed 500 km'],
    },
  },
  {
    timestamps: true,
  }
);

// Create 2dsphere index for geospatial queries
CenterSchema.index({ location: '2dsphere' });
CenterSchema.index({ verificationStatus: 1, isActive: 1 });
CenterSchema.index({ ownerUserId: 1 });

export const Center = mongoose.model('Center', CenterSchema);
