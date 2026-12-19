import { env } from '../config/env.js';
import User from '../models/User.js';

/**
 * Ensures the single authorized account defined by ADMIN_EMAIL / ADMIN_PASSWORD
 * exists in MongoDB and stays synchronized if environment credentials change.
 */
export const ensureAdminUser = async () => {
  if (!env.adminEmail || !env.adminPassword) {
    return null;
  }

  const existing = await User.findOne({ email: env.adminEmail }).select('+password');

  if (!existing) {
    const created = await User.create({
      name: env.adminName,
      email: env.adminEmail,
      password: env.adminPassword,
    });
    console.log(`[Auth] Provisioned authorized login account: ${created.email}`);
    return created;
  }

  let modified = false;
  if (existing.name !== env.adminName) {
    existing.name = env.adminName;
    modified = true;
  }

  const passwordMatches = await existing.comparePassword(env.adminPassword);
  if (!passwordMatches) {
    existing.password = env.adminPassword;
    modified = true;
  }

  if (modified) {
    await existing.save();
    console.log(`[Auth] Updated authorized login account from environment: ${existing.email}`);
  } else {
    console.log(`[Auth] Authorized login account ready: ${existing.email}`);
  }

  return existing;
};
