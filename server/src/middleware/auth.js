import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { getStore } from '../db/store.js';

export function signToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, email: user.email },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    const token =
      authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7)
        : req.cookies?.kith_token;

    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const payload = jwt.verify(token, env.jwtSecret);
    const store = getStore();
    const user = store.users.find((u) => u.id === payload.sub);

    if (!user) {
      return res.status(401).json({ error: 'Account not found' });
    }
    if (user.isSuspended) {
      return res.status(403).json({ error: 'Your account has been suspended by Trust & Safety.' });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session token' });
  }
}

export function optionalAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    const token =
      authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7)
        : req.cookies?.kith_token;

    if (token) {
      const payload = jwt.verify(token, env.jwtSecret);
      const store = getStore();
      const user = store.users.find((u) => u.id === payload.sub);
      if (user && !user.isSuspended) {
        req.user = user;
      }
    }
  } catch {
    // ignore invalid optional token
  }
  next();
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Admin moderation permissions required' });
  }
  next();
}
