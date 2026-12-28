import mongoose from 'mongoose';
import followModel from '../models/follow.model.js';
import userModel from '../models/user.model.js';
import { assertCanView, findVisibleUser, inactiveUserIds } from '../services/access.service.js';
import { skipFor, buildPagination } from '../utils/pagination.utils.js';
import { AppError, isDuplicateKey } from '../utils/errors.js';

const bump = async (followerId, followingId, by, session) => {
    await userModel.updateOne({ _id: followerId }, { $inc: { followingCount: by } }, { session });
    await userModel.updateOne({ _id: followingId }, { $inc: { followersCount: by } }, { session });
};

export const followUser = async (req, res) => {
    const followerId = req.user._id;
    if (followerId.equals(req.valid.params.id)) throw new AppError(400, 'You cannot follow yourself');

    const target = await findVisibleUser(req.valid.params.id);
    const status = target.isPrivate ? 'pending' : 'accepted';
    let follow;

    try {
        await mongoose.connection.transaction(async (session) => {
            [follow] = await followModel.create([{ follower: followerId, following: target._id, status }], { session });
            if (status === 'accepted') await bump(followerId, target._id, 1, session);
        });
    } catch (error) {
        if (isDuplicateKey(error)) throw new AppError(409, 'You already follow or have requested this user');
        throw error;
    }

    return res
        .status(201)
        .json({ success: true, message: status === 'pending' ? 'Follow request sent' : 'User followed', follow });
};

// Used for unfollow, cancel and decline
const removeFollow = async (filter, notFoundMessage) => {
    let follow;
    await mongoose.connection.transaction(async (session) => {
        follow = await followModel.findOneAndDelete(filter, { session });
        if (!follow) throw new AppError(404, notFoundMessage);
        if (follow.status === 'accepted') await bump(follow.follower, follow.following, -1, session);
    });
    return follow;
};

export const unfollowUser = async (req, res) => {
    const follow = await removeFollow(
        { follower: req.user._id, following: req.valid.params.id, status: 'accepted' },
        'You do not follow this user'
    );
    return res.status(200).json({ success: true, message: 'Unfollowed successfully', follow });
};

export const cancelFollowRequest = async (req, res) => {
    const follow = await removeFollow(
        { follower: req.user._id, following: req.valid.params.id, status: 'pending' },
        'Follow request not found'
    );
    return res.status(200).json({ success: true, message: 'Follow request cancelled', follow });
};

export const declineFollowRequest = async (req, res) => {
    const follow = await removeFollow(
        { follower: req.valid.params.id, following: req.user._id, status: 'pending' },
        'Follow request not found'
    );
    return res
        .status(200)
        .json({
            success: true,
            message: 'Follow request declined',
            request: { follower: follow.follower, following: follow.following, status: 'declined' }
        });
};

export const acceptFollowRequest = async (req, res) => {
    let updatedFollow;

    await mongoose.connection.transaction(async (session) => {
        updatedFollow = await followModel.findOneAndUpdate(
            { follower: req.valid.params.id, following: req.user._id, status: 'pending' },
            { status: 'accepted' },
            { session, returnDocument: 'after' }
        );
        if (!updatedFollow) throw new AppError(404, 'Follow request not found');
        await bump(updatedFollow.follower, updatedFollow.following, 1, session);
    });

    return res.status(200).json({ success: true, message: 'Follow request accepted', updatedFollow });
};

const listFollows = async (res, { filter, side, key, totalKey, page }) => {
    const query = { ...filter, [side]: { $nin: await inactiveUserIds() } };
    const [items, total] = await Promise.all([
        followModel
            .find(query)
            .populate(side, 'username profilePhoto')
            .sort({ createdAt: -1, _id: -1 })
            .skip(skipFor(page))
            .limit(page.limit)
            .lean(),
        followModel.countDocuments(query)
    ]);

    return res.status(200).json({ success: true, [key]: items, pagination: buildPagination(page, total, totalKey) });
};

export const getFollowers = async (req, res) => {
    const owner = await assertCanView(req.user._id, req.valid.params.id);
    return listFollows(res, {
        filter: { following: owner._id, status: 'accepted' },
        side: 'follower',
        key: 'followers',
        totalKey: 'totalFollowers',
        page: req.valid.query
    });
};

export const getFollowing = async (req, res) => {
    const owner = await assertCanView(req.user._id, req.valid.params.id);
    return listFollows(res, {
        filter: { follower: owner._id, status: 'accepted' },
        side: 'following',
        key: 'following',
        totalKey: 'totalFollowing',
        page: req.valid.query
    });
};

export const getFollowRequests = async (req, res) =>
    listFollows(res, {
        filter: { following: req.user._id, status: 'pending' },
        side: 'follower',
        key: 'followRequests',
        totalKey: 'totalRequests',
        page: req.valid.query
    });
