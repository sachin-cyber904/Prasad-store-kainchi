import Razorpay from 'razorpay';
import { env } from '../config/env.js';

let instance;

export function getRazorpay() {
  if (!env.razorpayKeyId || !env.razorpayKeySecret) {
    const err = new Error('Payments are not configured yet (Razorpay keys missing).');
    err.status = 500;
    throw err;
  }
  if (!instance) instance = new Razorpay({ key_id: env.razorpayKeyId, key_secret: env.razorpayKeySecret });
  return instance;
}
