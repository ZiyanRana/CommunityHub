import express from 'express';
import { likePost, unlikePost } from '../controllers/like.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const likeRouter = express.Router();

// Path: /api/v1/likes
likeRouter.post('/:id', authMiddleware, likePost);
likeRouter.delete('/:id', authMiddleware, unlikePost);

export default likeRouter;