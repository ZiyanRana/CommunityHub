import userModel from '../models/user.model.js';
import followModel from '../models/follow.model.js';
import postModel from '../models/post.model.js';
import { AppError } from '../utils/errors.js';

export const findVisibleUser = async (userId) => {
    const user = await userModel.findOne({ _id: userId, active: true, verified: true });
    if (!user) throw new AppError(404, 'User not found');
    return user;
};

export const canViewContent = async (viewerId, owner) => {
    if (owner._id.equals(viewerId) || !owner.isPrivate) return true;
    return Boolean(await followModel.exists({ follower: viewerId, following: owner._id, status: 'accepted' }));
};

export const assertCanView = async (viewerId, ownerId) => {
    const owner = await findVisibleUser(ownerId);
    if (!(await canViewContent(viewerId, owner))) throw new AppError(403, 'This account is private');
    return owner;
};

export const findVisiblePost = async (viewerId, postId) => {
    const post = await postModel.findById(postId);
    if (!post) throw new AppError(404, 'Post not found');
    await assertCanView(viewerId, post.creator);
    return post;
};

export const inactiveUserIds = () => userModel.distinct('_id', { active: false });

// Creators whose posts this viewer must not see in feeds and search.
// At very large scale, replace with a precomputed per-user feed.
export const hiddenCreatorIds = async (viewerId) => {
    const followed = await followModel.distinct('following', { follower: viewerId, status: 'accepted' });

    return userModel.distinct('_id', {
        _id: { $ne: viewerId },
        $or: [{ active: false }, { isPrivate: true, _id: { $nin: followed } }]
    });
};
