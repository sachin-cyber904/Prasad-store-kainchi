import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import SmtpSetting from '../models/SmtpSetting.js';
import { decrypt } from '../utils/secretBox.js';

let cached = null; // { cfg, transporter }

export function resetMailCache() {
  cached = null;
}

// Settings saved in Admin > Email settings win; the old .env values are the fallback.
export async function getMailConfig() {
  let doc = null;
  try { doc = await SmtpSetting.findById('smtp').lean(); } catch { /* DB not ready: use env */ }
  if (doc?.host) {
    const from = doc.fromEmail ? (doc.fromName ? `"${doc.fromName.replace(/"/g, '')}" <${doc.fromEmail}>` : doc.fromEmail) : env.mailFrom;
    return {
      host: doc.host, port: doc.port, encryption: doc.encryption,
      user: doc.username, pass: decrypt(doc.passEnc), from,
      notifyEmail: doc.notifyEmail || env.adminNotifyEmail,
    };
  }
  return {
    host: env.smtpHost, port: env.smtpPort, encryption: env.smtpPort === 465 ? 'ssl' : 'tls',
    user: env.smtpUser, pass: env.smtpPass, from: env.mailFrom, notifyEmail: env.adminNotifyEmail,
  };
}

function getTransporter(cfg) {
  if (!cfg.host) return null;
  const sig = JSON.stringify([cfg.host, cfg.port, cfg.encryption, cfg.user, cfg.pass]);
  if (cached?.sig === sig) return cached.transporter;
  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.encryption === 'ssl',
    requireTLS: cfg.encryption === 'tls',
    auth: cfg.user ? { user: cfg.user, pass: cfg.pass } : undefined,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
  cached = { sig, transporter };
  return transporter;
}

export async function sendMail(to, subject, text) {
  if (!to) return;
  const cfg = await getMailConfig();
  const t = getTransporter(cfg);
  if (!t) {
    console.log(`[email not configured] To: ${to}\nSubject: ${subject}\n${text}\n`);
    return;
  }
  try {
    await t.sendMail({ from: cfg.from, to, subject, text });
  } catch (e) {
    console.error('Email failed:', e.message);
  }
}

// Used by the "Send test" button: unlike sendMail this reports the real error back to the admin
export async function sendTestMail(to) {
  const cfg = await getMailConfig();
  const t = getTransporter(cfg);
  if (!t) throw new Error('Mail server is not set up yet. Save the settings first.');
  await t.sendMail({
    from: cfg.from,
    to,
    subject: 'Test email from your store',
    text: 'Great news: your email settings work. Order emails will now be sent from this address.',
  });
}

const itemLines = (o) => o.items.map((i) => `- ${i.name} x ${i.qty}`).join('\n');

export function mailPaidToCustomer(order) {
  return sendMail(
    order.customer.email,
    `Order ${order.orderId} confirmed`,
    `Hello ${order.customer.name},\n\nThank you. We received your payment of Rs ${order.amount}.\n\nOrder ID: ${order.orderId}\n${itemLines(order)}\n\nYou can track your order on our website with your Order ID and phone number.\n`
  );
}

export async function mailPaidToAdmin(order) {
  const { notifyEmail } = await getMailConfig();
  return sendMail(
    notifyEmail,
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
