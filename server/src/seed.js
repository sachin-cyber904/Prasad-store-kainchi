import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import Product from './models/Product.js';
import Admin from './models/Admin.js';

const products = [
  {
    name: 'Small Prasad Box', slug: 'small-prasad-box', price: 299, mrp: 349, weight: '250 g', shelfLifeDays: 60,
    description: 'A small sealed box of dry offerings, packed fresh from the Kainchi Dham region.',
    contents: ['Mishri', 'Ilaichidana', 'Dry laddu (2 pcs)', 'Tulsi leaf pack'],
  },
  {
    name: 'Medium Prasad Box', slug: 'medium-prasad-box', price: 499, mrp: 579, weight: '500 g', shelfLifeDays: 60,
    description: 'Our most chosen box. Enough to share with family.',
    contents: ['Mishri', 'Ilaichidana', 'Dry laddu (4 pcs)', 'Dry fruits mix', 'Tulsi leaf pack'],
  },
  {
    name: 'Large Prasad Box', slug: 'large-prasad-box', price: 899, mrp: 1049, weight: '1 kg', shelfLifeDays: 60,
    description: 'A full box for a family puja or for gifting.',
    contents: ['Mishri', 'Ilaichidana', 'Dry laddu (8 pcs)', 'Dry fruits mix', 'Tulsi leaf pack', 'Small tulsi mala'],
  },
  {
    name: 'Mishri and Ilaichidana', slug: 'mishri-ilaichidana', price: 199, mrp: 229, weight: '200 g', shelfLifeDays: 180,
    description: 'Simple offering of mishri and ilaichidana in a sealed pouch.',
    contents: ['Mishri', 'Ilaichidana'], category: 'Offerings',
  },
  {
    name: 'Dry Fruits Box', slug: 'dry-fruits-box', price: 649, mrp: 749, weight: '400 g', shelfLifeDays: 120,
    description: 'Almonds, cashews, raisins and makhana in a sealed box.',
    contents: ['Almonds', 'Cashews', 'Raisins', 'Makhana'], category: 'Offerings',
  },
  {
    name: 'Tulsi Mala', slug: 'tulsi-mala', price: 149, mrp: 179, weight: '40 g', shelfLifeDays: 0,
    description: 'Hand-strung tulsi mala for japa and daily worship.',
    contents: ['Tulsi mala (108 beads)'], category: 'Puja items',
  },
];

await connectDB();

for (const p of products) {
  await Product.updateOne({ slug: p.slug }, { $setOnInsert: p }, { upsert: true });
}
console.log(`Products ready: ${products.length}`);

if (env.adminEmail && env.adminPassword) {
  const exists = await Admin.findOne({ email: env.adminEmail.toLowerCase() });
  if (!exists) {
    await Admin.create({
      email: env.adminEmail,
      passwordHash: await bcrypt.hash(env.adminPassword, 10),
    });
    console.log(`Admin created: ${env.adminEmail}`);
  } else {
    console.log('Admin already exists');
  }
} else {
  console.log('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env to create the admin account');
}

await mongoose.disconnect();
