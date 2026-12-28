import express from 'express';
import {
    followUser,
    unfollowUser,
    cancelFollowRequest,
    acceptFollowRequest,
    declineFollowRequest,
    getFollowers,
    getFollowing,
    getFollowRequests
} from '../controllers/follow.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import * as schema from '../validators/schemas.js';

const followRouter = express.Router();

// Path: /api/v1/follow
followRouter.use(authMiddleware);

const byId = validate({ params: schema.idParams });
const paged = validate({ params: schema.idParams, query: schema.pageQuery });

followRouter.get('/requests', validate({ query: schema.pageQuery }), getFollowRequests);
followRouter.get('/followers/:id', paged, getFollowers);
followRouter.get('/following/:id', paged, getFollowing);
followRouter.post('/:id', byId, followUser);
followRouter.delete('/:id', byId, unfollowUser);
followRouter.delete('/request/:id', byId, cancelFollowRequest);
followRouter.patch('/accept/:id', byId, acceptFollowRequest);
followRouter.delete('/decline/:id', byId, declineFollowRequest);

export default followRouter;
