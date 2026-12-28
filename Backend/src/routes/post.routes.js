import express from 'express';
import {
    getPosts,
    createPost,
    getSpecificUserPosts,
    getPost,
    editPost,
    deletePost
} from '../controllers/post.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { fileUpload } from '../middlewares/multer.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import * as schema from '../validators/schemas.js';

const postRouter = express.Router();

// Path: /api/v1/posts
postRouter.use(authMiddleware);

const byId = validate({ params: schema.idParams });

postRouter.get('/', validate({ query: schema.pageQuery }), getPosts);
postRouter.post('/', fileUpload, validate({ body: schema.createPost }), createPost);
postRouter.get('/user/:id', validate({ params: schema.idParams, query: schema.pageQuery }), getSpecificUserPosts);
postRouter.get('/:id', byId, getPost);
postRouter.patch('/:id', fileUpload, validate({ params: schema.idParams, body: schema.editPost }), editPost);
postRouter.delete('/:id', byId, deletePost);

export default postRouter;
