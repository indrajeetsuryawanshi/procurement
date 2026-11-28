import createHttpError from 'http-errors';
import { verifyJwt } from '../utils/jwt.js';

export function requireAuth(req, _res, next) {
  const header = req.headers['authorization'];
  if (!header || !header.startsWith('Bearer ')) {
    return next(createHttpError(401, 'Unauthorized: No token provided'));
  }
  const token = header.split(' ')[1];
  if (!token) {
    return next(createHttpError(401, 'Unauthorized: No token provided'));
  }
  try {
    const payload = verifyJwt(token);
    req.user = payload;
    next();
  } catch (err) {
    return next(createHttpError(401, 'Invalid token'));
  }
}

export function requireRoles(...roles) {
  return (req, _res, next) => {
    if (!req.user) return next(createHttpError(401, 'Unauthorized'));
    if (!roles.includes(req.user.role)) {
      return next(createHttpError(403, 'You do not have access'));
    }
    next();
  };
}


