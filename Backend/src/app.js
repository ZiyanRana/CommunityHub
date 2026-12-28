import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import { pinoHttp } from 'pino-http';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';
import { globalLimiter } from './middlewares/rateLimit.middleware.js';
import { notFound, errorHandler } from './middlewares/error.middleware.js';
import authRouter from './routes/auth.routes.js';
import postRouter from './routes/post.routes.js';
import otpRouter from './routes/otp.routes.js';
import accountRouter from './routes/account.routes.js';
import followRouter from './routes/follow.routes.js';
import searchRouter from './routes/search.routes.js';
import likeRouter from './routes/like.routes.js';
import commentRouter from './routes/comment.routes.js';

const app = express();

app.set('trust proxy', env.TRUST_PROXY);

app.use(pinoHttp({ logger }));
app.use(helmet());
app.use(cors({ origin: env.corsOrigins, credentials: true }));

app.get('/', (req, res) => res.send('Welcome to CommunityHub'));
app.get('/health', (req, res) => {
    const up = mongoose.connection.readyState === 1;
    res.status(up ? 200 : 503).json({ status: up ? 'ok' : 'unavailable' });
});

app.use(globalLimiter);
app.use(express.json({ limit: '32kb' }));
app.use(express.urlencoded({ extended: false, limit: '32kb' }));
app.use(cookieParser());

// Routes
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/posts', postRouter);
app.use('/api/v1/otp', otpRouter);
app.use('/api/v1/account', accountRouter);
app.use('/api/v1/follow', followRouter);
app.use('/api/v1/search', searchRouter);
app.use('/api/v1/likes', likeRouter);
app.use('/api/v1/comments', commentRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
