import { EQUIPMENT_STATUSES } from '../models/Equipment.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATA_IMAGE_REGEX = /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
const MAX_IMAGE_LENGTH = 700000;

const isValidImageSource = (value) => {
  if (value === '') return true;
  if (value.length > MAX_IMAGE_LENGTH) return false;
  if (DATA_IMAGE_REGEX.test(value)) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const validateEquipmentPayload = (payload = {}, { partial = false } = {}) => {
  const errors = {};
  const sanitized = {};

  if (!partial || Object.prototype.hasOwnProperty.call(payload, 'name')) {
    const rawName = typeof payload.name === 'string' ? payload.name.trim() : '';
    if (!rawName) {
      errors.name = 'Equipment name is required.';
    } else if (rawName.length < 2) {
      errors.name = 'Equipment name must be at least 2 characters long.';
    } else if (rawName.length > 100) {
      errors.name = 'Equipment name cannot exceed 100 characters.';
    } else {
      sanitized.name = rawName;
    }
  }

  if (!partial || Object.prototype.hasOwnProperty.call(payload, 'type')) {
    const rawType = typeof payload.type === 'string' ? payload.type.trim() : '';
    if (!rawType) {
      errors.type = 'Equipment type is required.';
    } else if (rawType.length < 2) {
      errors.type = 'Equipment type must be at least 2 characters long.';
    } else if (rawType.length > 60) {
      errors.type = 'Equipment type cannot exceed 60 characters.';
    } else {
      sanitized.type = rawType;
    }
  }

  if (!partial || Object.prototype.hasOwnProperty.call(payload, 'status')) {
    const rawStatus =
      typeof payload.status === 'string' ? payload.status.trim() : '';
    if (!rawStatus) {
      errors.status = 'Equipment status is required.';
    } else if (!EQUIPMENT_STATUSES.includes(rawStatus)) {
      errors.status = `Status must be one of: ${EQUIPMENT_STATUSES.join(', ')}.`;
    } else {
      sanitized.status = rawStatus;
    }
  }

  if (Object.prototype.hasOwnProperty.call(payload, 'imageUrl')) {
    const rawImage =
      typeof payload.imageUrl === 'string' ? payload.imageUrl.trim() : '';
    if (!isValidImageSource(rawImage)) {
      errors.imageUrl =
        'Provide a valid image URL (http/https) or upload a PNG, JPG, WebP, or GIF image under 500 KB.';
    } else {
      sanitized.imageUrl = rawImage;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized,
  };
};

export const validateRegisterPayload = (payload = {}) => {
  const errors = {};
  const name = typeof payload.name === 'string' ? payload.name.trim() : '';
  const email =
    typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const password = typeof payload.password === 'string' ? payload.password : '';

  if (!name) {
    errors.name = 'Full name is required.';
  } else if (name.length < 2) {
    errors.name = 'Name must be at least 2 characters long.';
  } else if (name.length > 80) {
    errors.name = 'Name cannot exceed 80 characters.';
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please provide a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters long.';
  } else if (password.length > 128) {
    errors.password = 'Password cannot exceed 128 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: { name, email, password },
  };
};

export const validateLoginPayload = (payload = {}) => {
  const errors = {};
  const email =
    typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const password = typeof payload.password === 'string' ? payload.password : '';

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please provide a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: { email, password },
  };
};
