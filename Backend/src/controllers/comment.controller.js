import mongoose from 'mongoose';
import commentModel from '../models/comment.model.js';
import postModel from '../models/post.model.js';
import { findVisiblePost, inactiveUserIds } from '../services/access.service.js';
import { skipFor, buildPagination } from '../utils/pagination.utils.js';
import { AppError } from '../utils/errors.js';

// The comment must belong to the post in the URL and to the current user
const findOwnComment = async (req) => {
    const { id, commentId } = req.valid.params;
    await findVisiblePost(req.user._id, id);

    const comment = await commentModel.findOne({ _id: commentId, post: id });
    if (!comment) throw new AppError(404, 'Comment not found');
    if (!comment.user.equals(req.user._id)) throw new AppError(403, 'You can only change your own comments');
    return comment;
};

export const commentOnPost = async (req, res) => {
    const post = await findVisiblePost(req.user._id, req.valid.params.id);
    let comment;

    await mongoose.connection.transaction(async (session) => {
        [comment] = await commentModel.create(
            [{ user: req.user._id, post: post._id, comment: req.valid.body.comment }],
            { session }
        );
        await postModel.updateOne({ _id: post._id }, { $inc: { commentCount: 1 } }, { session, timestamps: false });
    });

    return res
        .status(201)
        .json({
            success: true,
            message: 'Comment added successfully',
            post: await postModel.findById(post._id).select('commentCount likeCount'),
            comment
        });
};

export const getPostComments = async (req, res) => {
    const post = await findVisiblePost(req.user._id, req.valid.params.id);
    const page = req.valid.query;
    const filter = { post: post._id, user: { $nin: await inactiveUserIds() } };

    const [comments, total] = await Promise.all([
        commentModel
            .find(filter)
            .populate('user', 'username profilePhoto')
            .sort({ createdAt: -1, _id: -1 })
            .skip(skipFor(page))
            .limit(page.limit)
            .lean(),
        commentModel.countDocuments(filter)
    ]);

    return res
        .status(200)
        .json({
            success: true,
            message: 'Comments fetched successfully',
            comments,
            pagination: buildPagination(page, total, 'totalComments')
        });
};

export const editComment = async (req, res) => {
    const comment = await findOwnComment(req);
    comment.set({ comment: req.valid.body.comment, edited: true });
    await comment.save();

    return res.status(200).json({ success: true, message: 'Comment updated successfully', comment });
};

export const deleteComment = async (req, res) => {
    const comment = await findOwnComment(req);

    await mongoose.connection.transaction(async (session) => {
        const { deletedCount } = await commentModel.deleteOne({ _id: comment._id }, { session });
        if (deletedCount) {
            await postModel.updateOne(
                { _id: comment.post },
                { $inc: { commentCount: -1 } },
                { session, timestamps: false }
            );
        }
    });

    return res.status(200).json({ success: true, message: 'Comment deleted successfully' });
};
