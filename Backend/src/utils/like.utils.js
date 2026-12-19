import likeModel from '../models/like.model.js';

export const getLikedPostIds = async (userId, posts) => {
    try {
        const likes = await likeModel
            .find({ user: userId, post: { $in: posts.map((post) => post._id) } })
            .select('post')
            .lean();

        return new Set(likes.map((like) => like.post.toString()));
    } catch (error) {
        console.error('Error fetching liked post ids:', error);
        return new Set();
    }
};