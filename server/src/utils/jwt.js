import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function signToken(userId) {
  return jwt.sign({ sub: String(userId) }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
}

export function verifyToken(token) {
  return jwt.verify(token, env.JWT_SECRET);
}

const DURATION = { s: 1e3, m: 6e4, h: 36e5, d: 864e5 };

export function expiresInToMs(value) {
  const match = /^(\d+)([smhd])$/.exec(String(value));
  return match ? Number(match[1]) * DURATION[match[2]] : 7 * DURATION.d;
}

export function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? 'strict' : 'lax',
    maxAge: expiresInToMs(env.JWT_EXPIRES_IN),
    path: '/',
  };
}