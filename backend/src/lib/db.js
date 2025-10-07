import mongoose from 'mongoose';

export async function connectMongo() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) throw new Error('MONGODB_URI not set');
  mongoose.set('strictQuery', true);
  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 15000,
    dbName: process.env.MONGODB_DB || 'careercompass',
  });
}

export default mongoose;

