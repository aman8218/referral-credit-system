import jwt from 'jsonwebtoken';

/**
 * Generate a unique referral code
 * Format: First 4 letters of name + random 4 digits
 */
export const generateReferralCode = (name: string): string => {
  const namePrefix = name.replace(/\s/g, '').substring(0, 4).toUpperCase();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `${namePrefix}${randomSuffix}`;
};

/**
 * Generate JWT token
 */
export const generateToken = (userId: string): string => {
  const secret = process.env.JWT_SECRET || 'fallback_secret_key';
  return jwt.sign({ userId }, secret, { expiresIn: '7d' });
};

/**
 * Verify JWT token
 */
export const verifyToken = (token: string): any => {
  const secret = process.env.JWT_SECRET || 'fallback_secret_key';
  return jwt.verify(token, secret);
};