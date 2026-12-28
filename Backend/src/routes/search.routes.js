import express from 'express';
import {
    searchPostsGeneric,
    searchPostsByTags,
    searchPostsByLocation,
    searchAccounts
} from '../controllers/search.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import * as schema from '../validators/schemas.js';

const searchRouter = express.Router();

// Path: /api/v1/search
searchRouter.use(authMiddleware, validate({ query: schema.searchQuery }));

searchRouter.get('/posts', searchPostsGeneric);
searchRouter.get('/posts/tags', searchPostsByTags);
searchRouter.get('/posts/location', searchPostsByLocation);
searchRouter.get('/accounts', searchAccounts);

export default searchRouter;
