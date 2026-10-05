import crypto from 'crypto';
import { env } from '../config/env.js';

// AES-256-GCM, key derived from JWT_SECRET. Keeps the SMTP password unreadable inside the database.
const key = () => crypto.createHash('sha256').update(`smtp:${env.jwtSecret}`).digest();

export function encrypt(text) {
  if (!text) return '';
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key(), iv);
  const data = Buffer.concat([c.update(String(text), 'utf8'), c.final()]);
  return [iv, c.getAuthTag(), data].map((b) => b.toString('base64')).join(':');
}

export function decrypt(payload) {
  if (!payload) return '';
  try {
    const [iv, tag, data] = payload.split(':').map((s) => Buffer.from(s, 'base64'));
    const d = crypto.createDecipheriv('aes-256-gcm', key(), iv);
    d.setAuthTag(tag);
    return Buffer.concat([d.update(data), d.final()]).toString('utf8');
  } catch {
    return ''; // JWT_SECRET changed or data damaged: admin must re-enter the password
  }
}
