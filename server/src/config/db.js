import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDB() {
  if (!env.mongoUri) {
    console.error('MONGO_URI is missing in .env');
    process.exit(1);
  }
  await mongoose.connect(env.mongoUri);
  console.log('MongoDB connected');
}
