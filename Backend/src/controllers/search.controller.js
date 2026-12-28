import userModel from '../models/user.model.js';
import { hiddenCreatorIds } from '../services/access.service.js';
import { listPosts } from '../services/post.service.js';
import { skipFor, buildPagination } from '../utils/pagination.utils.js';

export const searchAccounts = async (req, res) => {
    const { query, ...page } = req.valid.query;
    // Escaped, anchored prefix match on the username only
    const escaped = query.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const filter = { usernameLower: { $regex: `^${escaped}` }, verified: true, active: true };

    const [accounts, total] = await Promise.all([
        userModel
            .find(filter)
            .select('username profilePhoto bio isPrivate followersCount')
            .sort({ usernameLower: 1, _id: 1 })
            .skip(skipFor(page))
            .limit(page.limit)
            .lean(),
        userModel.countDocuments(filter)
    ]);

    return res
        .status(200)
        .json({ success: true, users: accounts, pagination: buildPagination(page, total, 'totalUsers') });
};

const searchPosts = (buildFilter, options) => async (req, res) => {
    const { query, ...page } = req.valid.query;
    const filter = { ...buildFilter(query), creator: { $nin: await hiddenCreatorIds(req.user._id) } };
    const result = await listPosts(req.user._id, filter, page, options);

    return res.status(200).json({ success: true, ...result });
};

export const searchPostsGeneric = searchPosts((query) => ({ $text: { $search: query } }), {
    sort: { score: { $meta: 'textScore' } },
    projection: { score: { $meta: 'textScore' } }
});
export const searchPostsByTags = searchPosts((query) => ({ tags: query.toLowerCase() }));
export const searchPostsByLocation = searchPosts((query) => ({ location: query.toLowerCase() }));
