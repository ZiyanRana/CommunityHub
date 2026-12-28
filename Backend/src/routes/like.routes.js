import express from 'express';
import { likePost, unlikePost } from '../controllers/like.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import * as schema from '../validators/schemas.js';

const likeRouter = express.Router();

// Path: /api/v1/likes
likeRouter.use(authMiddleware);

likeRouter.post('/:id', validate({ params: schema.idParams }), likePost);
likeRouter.delete('/:id', validate({ params: schema.idParams }), unlikePost);

export default likeRouter;
