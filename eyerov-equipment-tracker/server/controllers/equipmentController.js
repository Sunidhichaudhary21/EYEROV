import Equipment, { EQUIPMENT_STATUSES } from '../models/Equipment.js';
import {
  emitEquipmentCreated,
  emitEquipmentDeleted,
  emitEquipmentUpdated,
} from '../sockets/equipmentSocket.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateEquipmentPayload } from '../utils/validators.js';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * @route   GET /api/equipment
 * @desc    Fetch all equipment records (supports optional search, type, status filters)
 * @access  Private
 */
export const getAllEquipment = asyncHandler(async (req, res) => {
  const { search, type, status } = req.query;
  const filter = {};

  if (typeof search === 'string' && search.trim()) {
    filter.name = { $regex: escapeRegex(search.trim()), $options: 'i' };
  }

  if (typeof type === 'string' && type.trim() && type.trim() !== 'All') {
    filter.type = { $regex: `^${escapeRegex(type.trim())}$`, $options: 'i' };
  }

  if (typeof status === 'string' && status.trim() && status.trim() !== 'All') {
    if (!EQUIPMENT_STATUSES.includes(status.trim())) {
      throw new ApiError(
        400,
        `Invalid status filter. Allowed values: ${EQUIPMENT_STATUSES.join(', ')}.`
      );
    }
    filter.status = status.trim();
  }

  const equipment = await Equipment.find(filter)
    .sort({ updatedAt: -1, createdAt: -1 })
    .lean();

  return res.status(200).json({
    success: true,
    count: equipment.length,
    data: equipment,
  });
});

/**
 * @route   GET /api/equipment/:id
 * @desc    Fetch a single equipment record by ID
 * @access  Private
 */
export const getEquipmentById = asyncHandler(async (req, res) => {
  const equipment = await Equipment.findById(req.params.id).lean();
  if (!equipment) {
    throw new ApiError(404, 'Equipment record not found.');
  }

  return res.status(200).json({
    success: true,
    data: equipment,
  });
});

/**
 * @route   POST /api/equipment
 * @desc    Create a new equipment record and emit equipment:created
 * @access  Private
 */
export const createEquipment = asyncHandler(async (req, res) => {
  const { isValid, errors, sanitized } = validateEquipmentPayload(req.body);
  if (!isValid) {
    throw new ApiError(400, 'Please fix the validation errors.', errors);
  }

  const duplicate = await Equipment.findOne({
    name: sanitized.name,
    type: sanitized.type,
  })
    .collation({ locale: 'en', strength: 2 })
    .lean();

  if (duplicate) {
    throw new ApiError(
      409,
      `"${sanitized.name}" (${sanitized.type}) already exists in the inventory.`,
      { name: 'An equipment record with this name and type already exists.' }
    );
  }

  const created = await Equipment.create(sanitized);
  const record = created.toObject();

  // Emit Socket.IO event only AFTER successful MongoDB insert
  emitEquipmentCreated(record);

  return res.status(201).json({
    success: true,
    message: 'Equipment added successfully.',
    data: record,
  });
});

/**
 * @route   PUT /api/equipment/:id
 * @desc    Update an existing equipment record and emit equipment:updated
 * @access  Private
 */
export const updateEquipment = asyncHandler(async (req, res) => {
  const existing = await Equipment.findById(req.params.id);
  if (!existing) {
    throw new ApiError(404, 'Equipment record not found.');
  }

  const { isValid, errors, sanitized } = validateEquipmentPayload(req.body, {
    partial: true,
  });
  if (!isValid) {
    throw new ApiError(400, 'Please fix the validation errors.', errors);
  }

  if (Object.keys(sanitized).length === 0) {
    throw new ApiError(400, 'Provide at least one field to update (name, type, or status).');
  }

  const nextName = sanitized.name ?? existing.name;
  const nextType = sanitized.type ?? existing.type;

  const duplicate = await Equipment.findOne({
    _id: { $ne: existing._id },
    name: nextName,
    type: nextType,
  })
    .collation({ locale: 'en', strength: 2 })
    .lean();

  if (duplicate) {
    throw new ApiError(
      409,
      `"${nextName}" (${nextType}) already exists in the inventory.`,
      { name: 'Another equipment record with this name and type already exists.' }
    );
  }

  const updated = await Equipment.findByIdAndUpdate(
    req.params.id,
    { $set: sanitized },
    { new: true, runValidators: true }
  ).lean();

  // Emit Socket.IO event only AFTER successful MongoDB update
  emitEquipmentUpdated(updated);

  return res.status(200).json({
    success: true,
    message: 'Equipment updated successfully.',
    data: updated,
  });
});

/**
 * @route   DELETE /api/equipment/:id
 * @desc    Delete an equipment record and emit equipment:deleted
 * @access  Private
 */
export const deleteEquipment = asyncHandler(async (req, res) => {
  const deleted = await Equipment.findByIdAndDelete(req.params.id).lean();
  if (!deleted) {
    throw new ApiError(404, 'Equipment record not found.');
  }

  // Emit Socket.IO event only AFTER successful MongoDB deletion
  emitEquipmentDeleted(deleted._id);

  return res.status(200).json({
    success: true,
    message: 'Equipment deleted successfully.',
    data: { _id: deleted._id, id: String(deleted._id) },
  });
});
