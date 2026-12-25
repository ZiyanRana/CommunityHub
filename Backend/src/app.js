import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRouter from './routes/auth.routes.js';
import postRouter from './routes/post.routes.js';
import otpRouter from './routes/otp.routes.js';
import accountRouter from './routes/account.routes.js';
import followRouter from './routes/follow.routes.js';
import searchRouter from './routes/search.routes.js';
import likeRouter from './routes/like.routes.js';
import commentRouter from './routes/comment.routes.js';

const app = express();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));
app.use(cookieParser());

// Routes
app.get('/', (req, res) => {
    res.send('Welcome to CommunityHub');
});
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/posts', postRouter);
app.use('/api/v1/otp', otpRouter);
app.use('/api/v1/account', accountRouter);
app.use('/api/v1/follow', followRouter);
app.use('/api/v1/search', searchRouter);
app.use('/api/v1/likes', likeRouter);
app.use('/api/v1/comments', commentRouter);

export default app;