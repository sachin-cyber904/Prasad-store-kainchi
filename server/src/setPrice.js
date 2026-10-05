import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Product from './models/Product.js';

// Yahan prices badlo: slug -> { price, mrp }
const updates = {
  'small-prasad-box':  { price: 1, mrp: 1 },
  'medium-prasad-box': { price: 549, mrp: 629 },
  'large-prasad-box':  { price: 949, mrp: 1099 },
};

await connectDB();
for (const [slug, data] of Object.entries(updates)) {
  const r = await Product.updateOne({ slug }, { $set: data });
  console.log(slug, r.matchedCount ? 'updated' : 'NOT FOUND');
}
await mongoose.disconnect();