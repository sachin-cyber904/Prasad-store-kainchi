import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import Order, { STATUSES } from '../models/Order.js';
import Product from '../models/Product.js';
import { env } from '../config/env.js';
import { mailShipped, sendTestMail, resetMailCache } from '../services/email.js';
import SmtpSetting from '../models/SmtpSetting.js';
import { encrypt } from '../utils/secretBox.js';
import { slugify } from '../utils/slugify.js';

export async function login(req, res) {
  const email = String(req.body?.email || '').toLowerCase().trim();
  const admin = await Admin.findOne({ email });
  const ok = admin && (await bcrypt.compare(String(req.body?.password || ''), admin.passwordHash));
  if (!ok) return res.status(401).json({ message: 'Wrong email or password' });
  const token = jwt.sign({ id: admin._id, email: admin.email }, env.jwtSecret, { expiresIn: '7d' });
  res.json({ token });
}

// status: '' (default) = paid and later, 'ALL' = everything, or one exact status
export async function listOrders(req, res) {
  const { status } = req.query;
  let filter = { status: { $ne: 'PLACED' } };
  if (status === 'ALL') filter = {};
  else if (STATUSES.includes(status)) filter = { status };
  const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(300);
  res.json(orders);
}

export async function getOrder(req, res) {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json(order);
}

export async function updateOrder(req, res) {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  const { status, shipment } = req.body || {};
  const wasShipped = order.status === 'SHIPPED';

  if (status) {
    if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status' });
    order.status = status;
  }
  if (shipment) {
    order.shipment = {
      courier: String(shipment.courier || '').trim(),
      awb: String(shipment.awb || '').trim(),
      trackingUrl: String(shipment.trackingUrl || '').trim(),
    };
  }
  await order.save();

  if (order.status === 'SHIPPED' && !wasShipped) mailShipped(order);
  res.json(order);
}

const pickProduct = (b = {}) => ({
  name: b.name,
  description: b.description,
  price: Number(b.price),
  mrp: Number(b.mrp) || 0,
  weight: b.weight,
  shelfLifeDays: Number(b.shelfLifeDays) || 0,
  category: b.category || 'Prasad boxes',
  images: Array.isArray(b.images) ? b.images.filter(Boolean) : [],
  contents: Array.isArray(b.contents) ? b.contents.filter(Boolean) : [],
  inStock: b.inStock !== false,
  active: b.active !== false,
});

export async function listAllProducts(req, res) {
  res.json(await Product.find().sort({ createdAt: 1 }));
}

export async function createProduct(req, res) {
  const data = pickProduct(req.body);
  if (!data.name || !(data.price >= 0)) return res.status(400).json({ message: 'Name and price are required' });
  data.slug = slugify(req.body.slug || data.name);
  res.status(201).json(await Product.create(data));
}

export async function updateProduct(req, res) {
  const data = pickProduct(req.body);
  if (req.body?.slug) data.slug = slugify(req.body.slug);
  const product = await Product.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
}

// Numbers for the admin dashboard
export async function stats(req, res) {
  const IST = 5.5 * 60 * 60 * 1000;
  const startOfToday = new Date(Math.floor((Date.now() + IST) / 86400000) * 86400000 - IST);
  const [byStatus, revenueAgg, today, recent] = await Promise.all([
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { status: { $in: ['PAID', 'PACKED', 'SHIPPED', 'DELIVERED'] } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    Order.countDocuments({ status: { $ne: 'PLACED' }, createdAt: { $gte: startOfToday } }),
    Order.find({ status: { $ne: 'PLACED' } }).sort({ createdAt: -1 }).limit(6),
  ]);
  res.json({
    counts: Object.fromEntries(byStatus.map((x) => [x._id, x.count])),
    revenue: revenueAgg[0]?.total || 0,
    today,
    recent,
  });
}

// Signed upload details so the admin can send photos straight to Cloudinary (free plan).
// The secret never leaves the server; the browser only gets a short-lived signature.
export function uploadSignature(req, res) {
  const { cloudinaryCloudName: cloudName, cloudinaryApiKey: apiKey, cloudinaryApiSecret: secret } = env;
  if (!cloudName || !apiKey || !secret) {
    return res.status(503).json({ message: 'Photo upload is not set up yet. Add the CLOUDINARY_* values on the server.' });
  }
  const folder = 'prasad-store';
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = crypto.createHash('sha1').update(`folder=${folder}&timestamp=${timestamp}${secret}`).digest('hex');
  res.json({ cloudName, apiKey, folder, timestamp, signature });
}

// ---- Email (SMTP) settings ----
const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim());

const SCRIPT_URL_RE = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/;

export async function getSmtp(req, res) {
  const doc = await SmtpSetting.findById('smtp').lean();
  if (doc && (doc.host || doc.scriptUrl)) {
    return res.json({
      provider: doc.provider || 'smtp', scriptUrl: doc.scriptUrl || '', hasScriptSecret: Boolean(doc.scriptSecretEnc),
      host: doc.host, port: doc.port, encryption: doc.encryption, username: doc.username,
      fromEmail: doc.fromEmail, fromName: doc.fromName, notifyEmail: doc.notifyEmail,
      hasPassword: Boolean(doc.passEnc), configured: true,
    });
  }
  // Nothing saved yet: show what the server currently uses from .env so the admin can see and save it
  res.json({
    provider: 'smtp', scriptUrl: '', hasScriptSecret: false,
    host: env.smtpHost || '', port: env.smtpPort, encryption: env.smtpPort === 465 ? 'ssl' : 'tls',
    username: env.smtpUser || '', fromEmail: '', fromName: '', notifyEmail: env.adminNotifyEmail || '',
    hasPassword: Boolean(env.smtpPass), configured: false,
  });
}

export async function saveSmtp(req, res) {
  const b = req.body || {};
  const provider = b.provider === 'gmail_script' ? 'gmail_script' : 'smtp';
  const notifyEmail = String(b.notifyEmail || '').trim();
  if (notifyEmail && !emailOk(notifyEmail)) return res.status(400).json({ message: 'Enter a valid notification email' });

  const data = {
    provider,
    fromName: String(b.fromName || '').trim().slice(0, 80),
    notifyEmail,
  };

  if (provider === 'gmail_script') {
    const scriptUrl = String(b.scriptUrl || '').trim();
    if (!SCRIPT_URL_RE.test(scriptUrl)) {
      return res.status(400).json({ message: 'Script URL must look like https://script.google.com/macros/s/.../exec' });
    }
    data.scriptUrl = scriptUrl;
    const secret = String(b.scriptSecret || '');
    if (secret) data.scriptSecretEnc = encrypt(secret);
    else if (!(await SmtpSetting.exists({ _id: 'smtp', scriptSecretEnc: { $ne: '' } }))) {
      return res.status(400).json({ message: 'Enter the secret key you put in the script' });
    }
  } else {
    const host = String(b.host || '').trim();
    const port = Number(b.port);
    const fromEmail = String(b.fromEmail || '').trim();
    if (!host) return res.status(400).json({ message: 'SMTP host is required' });
    if (!(port > 0 && port < 65536)) return res.status(400).json({ message: 'Enter a valid port' });
    if (!emailOk(fromEmail)) return res.status(400).json({ message: 'Enter a valid From email' });
    Object.assign(data, {
      host, port,
      encryption: ['ssl', 'tls', 'none'].includes(b.encryption) ? b.encryption : 'tls',
      username: String(b.username || '').trim(),
      fromEmail,
    });
    const newPass = String(b.password || '');
    if (newPass) data.passEnc = encrypt(newPass); // blank = keep the current password
  }

  await SmtpSetting.findByIdAndUpdate('smtp', { $set: data }, { upsert: true, new: true, setDefaultsOnInsert: true });
  resetMailCache();
  res.json({ ok: true });
}

export async function testSmtp(req, res) {
  const to = String(req.body?.to || '').trim();
  if (!emailOk(to)) return res.status(400).json({ message: 'Enter a valid email to send the test to' });
  try {
    await sendTestMail(to);
    res.json({ ok: true, message: `Test email sent to ${to}. Check the inbox (and spam).` });
  } catch (e) {
    res.status(400).json({ message: `Could not send: ${e.message}` });
  }
}
