import mongoose from 'mongoose';
import userModel from '../models/user.model.js';
import postModel from '../models/post.model.js';
import likeModel from '../models/like.model.js';
import commentModel from '../models/comment.model.js';
import followModel from '../models/follow.model.js';
import sessionModel from '../models/session.model.js';
import otpModel from '../models/otp.model.js';
import { storage } from './imageKit.service.js';

// Removes every trace of a user and keeps other users' counters correct
export const deleteUserData = async (user) => {
    const userId = user._id;
    let fileIds = [];

    await mongoose.connection.transaction(async (session) => {
        const posts = await postModel.find({ creator: userId }).select('fileId').session(session);
        const postIds = posts.map((p) => p._id);
        fileIds = [user.profilePhotoId, ...posts.map((p) => p.fileId)].filter(Boolean);

        const following = await followModel.find({ follower: userId, status: 'accepted' }).session(session);
        await userModel.updateMany(
            { _id: { $in: following.map((f) => f.following) } },
            { $inc: { followersCount: -1 } },
            { session }
        );
        const followers = await followModel.find({ following: userId, status: 'accepted' }).session(session);
        await userModel.updateMany(
            { _id: { $in: followers.map((f) => f.follower) } },
            { $inc: { followingCount: -1 } },
            { session }
        );

        const likes = await likeModel.find({ user: userId }).session(session);
        await postModel.updateMany(
            { _id: { $in: likes.map((l) => l.post) } },
            { $inc: { likeCount: -1 } },
            { session }
        );

        const comments = await commentModel
            .aggregate([{ $match: { user: userId } }, { $group: { _id: '$post', n: { $sum: 1 } } }])
            .session(session);
        if (comments.length) {
            await postModel.bulkWrite(
                comments.map(({ _id, n }) => ({
                    updateOne: { filter: { _id }, update: { $inc: { commentCount: -n } } }
                })),
                { session }
            );
        }

        const mineOrOnMine = { $or: [{ user: userId }, { post: { $in: postIds } }] };
        await likeModel.deleteMany(mineOrOnMine, { session });
        await commentModel.deleteMany(mineOrOnMine, { session });
        await followModel.deleteMany({ $or: [{ follower: userId }, { following: userId }] }, { session });
        await postModel.deleteMany({ creator: userId }, { session });
        await sessionModel.deleteMany({ user: userId }, { session });
        await otpModel.deleteMany({ user: userId }, { session });
        await userModel.deleteOne({ _id: userId }, { session });
    });

    // Files are removed only after the database commit succeeds
    await Promise.all(fileIds.map((id) => storage.remove(id)));
};
