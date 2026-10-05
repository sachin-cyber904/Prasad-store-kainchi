import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporter;

function getTransporter() {
  if (!env.smtpHost) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: env.smtpUser ? { user: env.smtpUser, pass: env.smtpPass } : undefined,
    });
  }
  return transporter;
}

export async function sendMail(to, subject, text) {
  if (!to) return;
  const t = getTransporter();
  if (!t) {
    console.log(`[email not configured] To: ${to}\nSubject: ${subject}\n${text}\n`);
    return;
  }
  try {
    await t.sendMail({ from: env.mailFrom, to, subject, text });
  } catch (e) {
    console.error('Email failed:', e.message);
  }
}

const itemLines = (o) => o.items.map((i) => `- ${i.name} x ${i.qty}`).join('\n');

export function mailPaidToCustomer(order) {
  return sendMail(
    order.customer.email,
    `Order ${order.orderId} confirmed`,
    `Hello ${order.customer.name},\n\nThank you. We received your payment of Rs ${order.amount}.\n\nOrder ID: ${order.orderId}\n${itemLines(order)}\n\nYou can track your order on our website with your Order ID and phone number.\n`
  );
}

export function mailPaidToAdmin(order) {
  return sendMail(
    env.adminNotifyEmail,
    `New paid order ${order.orderId} (Rs ${order.amount})`,
    `${order.customer.name} - ${order.customer.phone}\n${order.address.line1}, ${order.address.city}, ${order.address.state} - ${order.address.pincode}\n\n${itemLines(order)}\n\nSankalp name: ${order.sankalpName || '-'}\n`
  );
}

export function mailShipped(order) {
  const s = order.shipment || {};
  return sendMail(
    order.customer.email,
    `Order ${order.orderId} shipped`,
    `Hello ${order.customer.name},\n\nYour order is on its way.\nCourier: ${s.courier || '-'}\nTracking number: ${s.awb || '-'}\nTrack: ${s.trackingUrl || 'use the Track Order page on our website'}\n`
  );
}
