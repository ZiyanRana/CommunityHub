import mongoose from 'mongoose';
import app from './src/app.js';
import { env } from './src/config/env.js';
import connectDB from './src/database/mongodb.js';
import { verifyEmailServer } from './src/services/nodemailer.service.js';
import { logger } from './src/utils/logger.js';

verifyEmailServer();

try {
    await connectDB();
} catch (error) {
    logger.error({ err: error }, 'Could not connect to MongoDB');
    process.exit(1);
}

const server = app.listen(env.PORT, (error) => {
    if (error) {
        logger.error({ err: error }, 'Could not start server');
        process.exit(1);
    }
    logger.info(`Server is running in ${env.NODE_ENV} mode at http://localhost:${env.PORT}`);
});

const shutdown = (signal) => {
    logger.info(`${signal} received, shutting down`);
    setTimeout(() => process.exit(1), 10000).unref();
    server.close(async () => {
        await mongoose.disconnect();
        process.exit(0);
    });
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
