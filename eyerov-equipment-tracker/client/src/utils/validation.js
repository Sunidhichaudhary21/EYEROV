import { EQUIPMENT_STATUSES } from './constants';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateEquipmentForm = ({ name = '', type = '', status = '' }) => {
  const errors = {};
  const trimmedName = name.trim();
  const trimmedType = type.trim();
  const trimmedStatus = status.trim();

  if (!trimmedName) {
    errors.name = 'Equipment name is required.';
  } else if (trimmedName.length < 2) {
    errors.name = 'Equipment name must be at least 2 characters.';
  } else if (trimmedName.length > 100) {
    errors.name = 'Equipment name cannot exceed 100 characters.';
  }

  if (!trimmedType) {
    errors.type = 'Equipment type is required.';
  } else if (trimmedType.length < 2) {
    errors.type = 'Equipment type must be at least 2 characters.';
  } else if (trimmedType.length > 60) {
    errors.type = 'Equipment type cannot exceed 60 characters.';
  }

  if (!trimmedStatus || !EQUIPMENT_STATUSES.includes(trimmedStatus)) {
    errors.status = 'Please select a valid status.';
  }

  return errors;
};

export const validateLoginForm = ({ email = '', password = '' }) => {
  const errors = {};
  const trimmedEmail = email.trim();

  if (!trimmedEmail) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  }

  return errors;
};

export const validateRegisterForm = ({
  name = '',
  email = '',
  password = '',
  confirmPassword = '',
}) => {
  const errors = {};
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();

  if (!trimmedName) {
    errors.name = 'Full name is required.';
  } else if (trimmedName.length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  } else if (trimmedName.length > 80) {
    errors.name = 'Name cannot exceed 80 characters.';
  }

  if (!trimmedEmail) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  if (confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
};

export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (!error) return fallback;
  if (error.response?.data?.message) return error.response.data.message;
  if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
    return 'Unable to reach the server. Please check your connection and try again.';
  }
  return error.message || fallback;
};
