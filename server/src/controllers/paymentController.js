import crypto from 'crypto';
import Order from '../models/Order.js';
import { env } from '../config/env.js';
import { mailPaidToCustomer, mailPaidToAdmin } from '../services/email.js';
import { sendWhatsApp } from '../services/whatsapp.js';

function safeEqual(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

// Marks an order PAID only once, so emails are never sent twice
async function markPaid(razorpayOrderId, paymentId) {
  const order = await Order.findOneAndUpdate(
    { 'payment.razorpayOrderId': razorpayOrderId, status: 'PLACED' },
    { $set: { status: 'PAID', 'payment.status': 'PAID', 'payment.paymentId': paymentId } },
    { new: true }
  );
  if (!order) return Order.findOne({ 'payment.razorpayOrderId': razorpayOrderId });

  mailPaidToCustomer(order);
  mailPaidToAdmin(order);
  sendWhatsApp(order.customer.phone, `Payment received for ${order.orderId}. Thank you!`);
  return order;
}

export async function verifyPayment(req, res) {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ message: 'Missing payment details' });
  }
  const expected = crypto
    .createHmac('sha256', env.razorpayKeySecret || '')
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');
  if (!safeEqual(expected, razorpay_signature)) {
    return res.status(400).json({ message: 'Payment verification failed' });
  }
  const order = await markPaid(razorpay_order_id, razorpay_payment_id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json({ orderId: order.orderId, status: order.status });
}

// Razorpay webhook: the final source of truth. Body is the raw Buffer.
export async function webhook(req, res) {
  const signature = req.headers['x-razorpay-signature'];
  if (!signature || !env.razorpayWebhookSecret || !Buffer.isBuffer(req.body)) {
    return res.status(400).json({ message: 'Invalid request' });
  }
  const expected = crypto.createHmac('sha256', env.razorpayWebhookSecret).update(req.body).digest('hex');
  if (!safeEqual(expected, signature)) {
    return res.status(400).json({ message: 'Invalid signature' });
  }
  const event = JSON.parse(req.body.toString('utf8'));
  if (event.event === 'payment.captured' || event.event === 'order.paid') {
    const payment = event.payload?.payment?.entity;
    if (payment?.order_id) await markPaid(payment.order_id, payment.id);
  }
  res.json({ ok: true });
}
