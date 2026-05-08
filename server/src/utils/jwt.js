const DEFAULT_JWT_SECRET = 'dev-only-secret-change-in-production';

export const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET?.trim();

  if (!secret) {
    console.warn('JWT_SECRET is not set. Using a dev-only fallback secret. Set JWT_SECRET in server/.env for production use.');
    return DEFAULT_JWT_SECRET;
  }

  return secret;
};