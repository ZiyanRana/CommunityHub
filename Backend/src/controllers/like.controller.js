import mongoose from 'mongoose';
import likeModel from '../models/like.model.js';
import postModel from '../models/post.model.js';
import { findVisiblePost } from '../services/access.service.js';
import { AppError, isDuplicateKey } from '../utils/errors.js';

export const likePost = async (req, res) => {
    const post = await findVisiblePost(req.user._id, req.valid.params.id);
    const data = { user: req.user._id, post: post._id };
    let like;

    try {
        await mongoose.connection.transaction(async (session) => {
            [like] = await likeModel.create([data], { session });
            await postModel.updateOne({ _id: post._id }, { $inc: { likeCount: 1 } }, { session, timestamps: false });
        });
    } catch (error) {
        if (!isDuplicateKey(error)) throw error;
        return res
            .status(200)
            .json({ success: true, message: 'Post already liked', post: await likeModel.findOne(data) });
    }

    return res.status(201).json({ success: true, message: 'Post liked successfully', post: like });
};

export const unlikePost = async (req, res) => {
    const postId = req.valid.params.id;
    let like;

    await mongoose.connection.transaction(async (session) => {
        like = await likeModel.findOneAndDelete({ user: req.user._id, post: postId }, { session });
        if (!like) throw new AppError(404, 'You have not liked this post');
        await postModel.updateOne({ _id: postId }, { $inc: { likeCount: -1 } }, { session, timestamps: false });
    });

    return res.status(200).json({ success: true, message: 'Post unliked successfully', post: like });
};
