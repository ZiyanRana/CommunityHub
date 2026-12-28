import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

const connectDB = async () => {
    await mongoose.connect(env.MONGODB_URI);
    logger.info('MongoDB connected successfully!');
};

export default connectDB;
