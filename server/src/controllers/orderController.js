import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { env } from '../config/env.js';
import { getRazorpay } from '../services/razorpay.js';
import { nextOrderId } from '../utils/orderId.js';

const phoneRe = /^[6-9]\d{9}$/;
const pinRe = /^\d{6}$/;
const clean = (v) => String(v ?? '').trim();
const bad = (res, message) => res.status(400).json({ message });

export async function createOrder(req, res) {
  const { customer = {}, address = {}, items = [], sankalpName = '' } = req.body || {};

  const c = { name: clean(customer.name), phone: clean(customer.phone), email: clean(customer.email) };
  const a = {
    line1: clean(address.line1),
    city: clean(address.city),
    state: clean(address.state),
    pincode: clean(address.pincode),
  };

  if (c.name.length < 2) return bad(res, 'Please enter your name');
  if (!phoneRe.test(c.phone)) return bad(res, 'Enter a valid 10 digit mobile number');
  if (c.email && !/^\S+@\S+\.\S+$/.test(c.email)) return bad(res, 'Enter a valid email or leave it empty');
  if (!a.line1 || !a.city || !a.state) return bad(res, 'Please fill the full address');
  if (!pinRe.test(a.pincode)) return bad(res, 'Enter a valid 6 digit pincode');
  if (!Array.isArray(items) || items.length === 0) return bad(res, 'Your cart is empty');

  // Prices always come from the database, never from the browser
  const ids = items.map((i) => i.productId);
  const products = await Product.find({ _id: { $in: ids }, active: true });
  const lines = [];
  let subtotal = 0;

  for (const item of items) {
    const p = products.find((x) => String(x._id) === String(item.productId));
    const qty = Number(item.qty);
    if (!p) return bad(res, 'A product in your cart is no longer available');
    if (!p.inStock) return bad(res, `${p.name} is out of stock`);
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) return bad(res, 'Invalid quantity');
    lines.push({ productId: p._id, name: p.name, price: p.price, qty });
    subtotal += p.price * qty;
  }

  const shippingCharge = subtotal >= env.freeShippingAbove ? 0 : env.shippingFlat;
  const amount = subtotal + shippingCharge;
  const orderId = await nextOrderId();

  const rzpOrder = await getRazorpay().orders.create({
    amount: Math.round(amount * 100),
    currency: 'INR',
    receipt: orderId,
  });

  await Order.create({
    orderId,
    customer: c,
    address: a,
    items: lines,
    amount,
    shippingCharge,
    sankalpName: clean(sankalpName).slice(0, 120),
    payment: { razorpayOrderId: rzpOrder.id, status: 'CREATED' },
  });

  res.json({ orderId, razorpayOrderId: rzpOrder.id, amount, keyId: env.razorpayKeyId });
}

export async function trackOrder(req, res) {
  const orderId = clean(req.query.orderId).toUpperCase();
  const phone = clean(req.query.phone);
  const order = await Order.findOne({ orderId, 'customer.phone': phone });
  if (!order || order.status === 'PLACED') {
    return res.status(404).json({ message: 'No order found. Check the Order ID and phone number.' });
  }
  res.json({
    orderId: order.orderId,
    status: order.status,
    createdAt: order.createdAt,
    amount: order.amount,
    items: order.items.map((i) => ({ name: i.name, qty: i.qty })),
    shipment: order.shipment,
  });
}
