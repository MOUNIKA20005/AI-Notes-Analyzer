import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ai_meeting_notes';

    if (!process.env.MONGO_URI) {
      console.warn('MONGO_URI is not set. Falling back to a local MongoDB instance at mongodb://127.0.0.1:27017/ai_meeting_notes');
    }

    const connection = await mongoose.connect(mongoUri);
    console.log(`MongoDB connected: ${connection.connection.host}`);
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
};
