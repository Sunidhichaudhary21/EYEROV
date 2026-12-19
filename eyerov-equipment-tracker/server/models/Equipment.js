import mongoose from 'mongoose';

export const EQUIPMENT_STATUSES = ['Available', 'In Use', 'Maintenance'];

const equipmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Equipment name is required.'],
      trim: true,
      minlength: [2, 'Equipment name must be at least 2 characters long.'],
      maxlength: [100, 'Equipment name cannot exceed 100 characters.'],
    },
    type: {
      type: String,
      required: [true, 'Equipment type is required.'],
      trim: true,
      minlength: [2, 'Equipment type must be at least 2 characters long.'],
      maxlength: [60, 'Equipment type cannot exceed 60 characters.'],
    },
    status: {
      type: String,
      required: [true, 'Equipment status is required.'],
      enum: {
        values: EQUIPMENT_STATUSES,
        message: 'Status must be one of: Available, In Use, Maintenance.',
      },
      default: 'Available',
      trim: true,
    },
    imageUrl: {
      type: String,
      default: '',
      trim: true,
      maxlength: [700000, 'Image size is too large. Please upload a smaller image.'],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Prevent duplicate equipment records with the same name & type (case-insensitive)
equipmentSchema.index(
  { name: 1, type: 1 },
  {
    unique: true,
    collation: { locale: 'en', strength: 2 },
    name: 'unique_equipment_name_type',
  }
);

equipmentSchema.index({ status: 1, updatedAt: -1 });

const Equipment = mongoose.model('Equipment', equipmentSchema);

export default Equipment;
