import Counter from '../models/Counter.js';

// Example: PRS-2026-0001
export async function nextOrderId() {
  const year = new Date().getFullYear();
  const counter = await Counter.findOneAndUpdate(
    { _id: `order-${year}` },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return `PRS-${year}-${String(counter.seq).padStart(4, '0')}`;
}
