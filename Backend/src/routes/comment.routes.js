import express from 'express';
import { getPostComments, commentOnPost, deleteComment, editComment } from '../controllers/comment.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import * as schema from '../validators/schemas.js';

const commentRouter = express.Router();

// Path: /api/v1/comments
commentRouter.use(authMiddleware);

commentRouter.get('/:id', validate({ params: schema.idParams, query: schema.pageQuery }), getPostComments);
commentRouter.post('/:id', validate({ params: schema.idParams, body: schema.comment }), commentOnPost);
commentRouter.patch('/:id/:commentId', validate({ params: schema.commentParams, body: schema.comment }), editComment);
commentRouter.delete('/:id/:commentId', validate({ params: schema.commentParams }), deleteComment);

export default commentRouter;
