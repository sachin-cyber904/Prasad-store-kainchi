import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, default: 0 },
    weight: { type: String, default: '' },
    shelfLifeDays: { type: Number, default: 0 },
    category: { type: String, default: 'Prasad boxes' },
    images: { type: [String], default: [] },
    contents: { type: [String], default: [] },
    inStock: { type: Boolean, default: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);
