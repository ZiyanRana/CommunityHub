import mongoose from 'mongoose';
import postModel from '../models/post.model.js';
import userModel from '../models/user.model.js';
import likeModel from '../models/like.model.js';
import commentModel from '../models/comment.model.js';
import { storage } from '../services/imageKit.service.js';
import { assertCanView, findVisiblePost, hiddenCreatorIds } from '../services/access.service.js';
import { listPosts, presentPost } from '../services/post.service.js';
import { AppError } from '../utils/errors.js';

const folderFor = (file) => `CommunityHub/${file.isImage ? 'images' : 'videos'}`;

const findOwnPost = async (req) => {
    const post = await postModel.findById(req.valid.params.id);
    if (!post) throw new AppError(404, 'Post not found');
    if (!post.creator.equals(req.user._id)) throw new AppError(403, 'You can only change your own posts');
    return post;
};

export const createPost = async (req, res) => {
    if (!req.file) throw new AppError(400, 'A post needs an image or video');

    const media = await storage.upload(req.file, folderFor(req.file));
    let post;

    try {
        await mongoose.connection.transaction(async (session) => {
            [post] = await postModel.create(
                [{ ...req.valid.body, creator: req.user._id, fileUrl: media.url, fileId: media.fileId }],
                { session }
            );
            await userModel.updateOne({ _id: req.user._id }, { $inc: { postsCount: 1 } }, { session });
        });
    } catch (error) {
        await storage.remove(media.fileId);
        throw error;
    }

    return res
        .status(201)
        .json({ success: true, message: 'Post created successfully', post: await presentPost(req.user._id, post) });
};

export const getPosts = async (req, res) => {
    const filter = { creator: { $nin: await hiddenCreatorIds(req.user._id) } };
    const result = await listPosts(req.user._id, filter, req.valid.query);

    return res.status(200).json({ success: true, message: 'Posts fetched successfully', ...result });
};

export const getPost = async (req, res) => {
    const post = await findVisiblePost(req.user._id, req.valid.params.id);

    return res
        .status(200)
        .json({ success: true, message: 'Post fetched successfully', post: await presentPost(req.user._id, post) });
};

export const getSpecificUserPosts = async (req, res) => {
    const owner = await assertCanView(req.user._id, req.valid.params.id);
    const result = await listPosts(req.user._id, { creator: owner._id }, req.valid.query);

    return res.status(200).json({ success: true, message: 'Posts fetched successfully', ...result });
};

export const editPost = async (req, res) => {
    const post = await findOwnPost(req);
    const changes = Object.fromEntries(Object.entries(req.valid.body).filter(([, value]) => value !== undefined));

    if (!Object.keys(changes).length && !req.file) throw new AppError(400, 'Nothing to update');

    const oldFileId = post.fileId;
    let media;
    if (req.file) {
        media = await storage.upload(req.file, folderFor(req.file));
        Object.assign(changes, { fileUrl: media.url, fileId: media.fileId });
    }

    try {
        post.set({ ...changes, isEdited: true });
        await post.save();
    } catch (error) {
        await storage.remove(media?.fileId);
        throw error;
    }
    if (media) await storage.remove(oldFileId);

    return res
        .status(200)
        .json({ success: true, message: 'Post updated successfully', post: await presentPost(req.user._id, post) });
};

export const deletePost = async (req, res) => {
    const post = await findOwnPost(req);

    await mongoose.connection.transaction(async (session) => {
        const { deletedCount } = await postModel.deleteOne({ _id: post._id }, { session });
        if (!deletedCount) throw new AppError(404, 'Post not found');

        await likeModel.deleteMany({ post: post._id }, { session });
        await commentModel.deleteMany({ post: post._id }, { session });
        await userModel.updateOne({ _id: post.creator }, { $inc: { postsCount: -1 } }, { session });
    });
    await storage.remove(post.fileId);

    return res.status(200).json({ success: true, message: 'Post deleted successfully' });
};
