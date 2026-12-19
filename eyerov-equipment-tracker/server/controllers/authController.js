import { env } from '../config/env.js';
import User from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  clearAuthCookie,
  setAuthCookie,
  signToken,
  verifyToken,
} from '../utils/generateToken.js';
import {
  validateLoginPayload,
  validateRegisterPayload,
} from '../utils/validators.js';

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user (disabled when restricted to env-configured credentials)
 * @access  Public (when ALLOW_PUBLIC_REGISTRATION=true)
 */
export const register = asyncHandler(async (req, res) => {
  if (!env.allowPublicRegistration) {
    throw new ApiError(
      403,
      'Public registration is disabled. Please sign in with the authorized operator credentials.'
    );
  }

  const { isValid, errors, sanitized } = validateRegisterPayload(req.body);
  if (!isValid) {
    throw new ApiError(400, 'Please fix the validation errors.', errors);
  }

  const existingUser = await User.findOne({ email: sanitized.email });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email address already exists.', {
      email: 'An account with this email address already exists.',
    });
  }

  const user = await User.create({
    name: sanitized.name,
    email: sanitized.email,
    password: sanitized.password,
  });

  const token = signToken(user._id);
  setAuthCookie(res, token);

  return res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    data: {
      user: user.toSafeObject(),
    },
  });
});

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user and issue an httpOnly JWT session cookie
 * @access  Public
 */
export const login = asyncHandler(async (req, res) => {
  const { isValid, errors, sanitized } = validateLoginPayload(req.body);
  if (!isValid) {
    throw new ApiError(400, 'Please enter a valid email and password.', errors);
  }

  if (!env.allowPublicRegistration && sanitized.email !== env.adminEmail) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const user = await User.findOne({ email: sanitized.email }).select('+password');
  if (!user || !(await user.comparePassword(sanitized.password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = signToken(user._id);
  setAuthCookie(res, token);

  return res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    data: {
      user: user.toSafeObject(),
    },
  });
});

/**
 * @route   POST /api/auth/logout
 * @desc    Clear session cookie and log out user
 * @access  Public
 */
export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

/**
 * @route   GET /api/auth/me
 * @desc    Get currently authenticated user
 * @access  Private
 */
export const getMe = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      user: req.user.toSafeObject(),
    },
  });
});

/**
 * @route   GET /api/auth/session
 * @desc    Check active session without returning 401 (avoids console errors on login page)
 * @access  Public
 */
export const getSession = asyncHandler(async (req, res) => {
  const token = req.cookies?.[env.cookieName];
  if (!token) {
    return res.status(200).json({
      success: true,
      data: { authenticated: false, user: null },
    });
  }

  try {
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.sub);
    if (!user || (!env.allowPublicRegistration && user.email !== env.adminEmail)) {
      return res.status(200).json({
        success: true,
        data: { authenticated: false, user: null },
      });
    }

    return res.status(200).json({
      success: true,
      data: { authenticated: true, user: user.toSafeObject() },
    });
  } catch {
    return res.status(200).json({
      success: true,
      data: { authenticated: false, user: null },
    });
  }
});
