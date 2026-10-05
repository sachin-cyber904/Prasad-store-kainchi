import mongoose from 'mongoose';

export const STATUSES = ['PLACED', 'PAID', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'];

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    customer: { name: String, phone: String, email: String },
    address: { line1: String, city: String, state: String, pincode: String },
    items: [{ productId: mongoose.Schema.Types.ObjectId, name: String, price: Number, qty: Number }],
    amount: Number,
    shippingCharge: { type: Number, default: 0 },
    payment: {
      razorpayOrderId: String,
      paymentId: String,
      status: { type: String, default: 'CREATED' },
    },
    status: { type: String, enum: STATUSES, default: 'PLACED' },
    shipment: { courier: String, awb: String, trackingUrl: String },
    sankalpName: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
