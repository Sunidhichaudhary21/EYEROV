import mongoose from 'mongoose';
import { ApiError } from '../utils/apiError.js';

export const validateObjectId = (paramName = 'id') => (req, _res, next) => {
  const value = req.params[paramName];
  if (!value || !mongoose.Types.ObjectId.isValid(value)) {
    return next(
      new ApiError(400, `Invalid ${paramName}: "${value}" is not a valid ID.`)
    );
  }
  return next();
};
