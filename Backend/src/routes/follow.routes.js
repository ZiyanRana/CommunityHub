import express from 'express';
import { authMiddleware } from '../middlewares/auth.middleware.js';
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

const followRouter = express.Router();

// Path: /api/v1/follow
followRouter.post('/:id', authMiddleware, followUser);
followRouter.delete('/:id', authMiddleware, unfollowUser);
followRouter.delete('/request/:id', authMiddleware, cancelFollowRequest);
followRouter.patch('/accept/:id', authMiddleware, acceptFollowRequest);
followRouter.delete('/decline/:id', authMiddleware, declineFollowRequest);
followRouter.get('/followers/:id', authMiddleware, getFollowers);
followRouter.get('/following/:id', authMiddleware, getFollowing);
followRouter.get('/requests', authMiddleware, getFollowRequests);

export default followRouter;
