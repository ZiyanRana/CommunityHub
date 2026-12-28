import postModel, { timeAgo } from '../models/post.model.js';
import likeModel from '../models/like.model.js';
import { skipFor, buildPagination } from '../utils/pagination.utils.js';

const CREATOR_FIELDS = 'username profilePhoto';

// One response shape for every endpoint that returns posts
export const presentPosts = async (viewerId, posts) => {
    const liked = await likeModel.distinct('post', { user: viewerId, post: { $in: posts.map((p) => p._id) } });
    const likedIds = new Set(liked.map(String));

    // fileId and __v are internal and never sent to clients
    return posts.map((post) => ({
        ...post,
        fileId: undefined,
        __v: undefined,
        id: String(post._id),
        postedTimeAgo: timeAgo(post.createdAt),
        isLiked: likedIds.has(String(post._id))
    }));
};

export const presentPost = async (viewerId, post) => {
    await post.populate('creator', CREATOR_FIELDS);
    const [result] = await presentPosts(viewerId, [post.toObject()]);
    return result;
};

export const listPosts = async (viewerId, filter, page, { sort = { createdAt: -1 }, projection } = {}) => {
    const [posts, total] = await Promise.all([
        postModel
            .find(filter, projection)
            .sort({ ...sort, _id: -1 })
            .skip(skipFor(page))
            .limit(page.limit)
            .populate('creator', CREATOR_FIELDS)
            .lean(),
        postModel.countDocuments(filter)
    ]);

    return { posts: await presentPosts(viewerId, posts), pagination: buildPagination(page, total, 'totalPosts') };
};
