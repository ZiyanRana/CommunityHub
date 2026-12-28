import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import userModel from '../models/user.model.js';
import otpModel from '../models/otp.model.js';
import followModel from '../models/follow.model.js';
import { storage } from '../services/imageKit.service.js';
import { sendEmail } from '../services/nodemailer.service.js';
import { issueOtp, matchOtp, useOtp } from '../services/otp.service.js';
import { revokeSessions } from '../services/session.service.js';
import { findVisibleUser, canViewContent } from '../services/access.service.js';
import { deleteUserData } from '../services/account.service.js';
import { clearRefreshCookie } from '../utils/cookies.js';
import { AppError, isDuplicateKey } from '../utils/errors.js';

const publicFields = ({
    _id,
    username,
    profilePhoto,
    bio,
    isPrivate,
    postsCount,
    followersCount,
    followingCount,
    createdAt
}) => ({
    _id,
    username,
    profilePhoto,
    bio,
    isPrivate,
    postsCount,
    followersCount,
    followingCount,
    createdAt
});
const ownFields = (user) => ({ ...publicFields(user), email: user.email, pendingEmail: user.pendingEmail });

export const getAccount = async (req, res) => {
    const user = await findVisibleUser(req.valid.params.id);
    const isOwn = user._id.equals(req.user._id);
    const follow = isOwn ? null : await followModel.findOne({ follower: req.user._id, following: user._id });

    return res.status(200).json({
        success: true,
        account: {
            ...(isOwn ? ownFields(user) : publicFields(user)),
            followStatus: follow?.status ?? null,
            canViewContent: await canViewContent(req.user._id, user)
        }
    });
};

export const updateAccount = async (req, res) => {
    const { name, mail, bio, password } = req.valid.body;
    const user = req.user;
    let newEmail;

    if (name && name !== user.username) {
        if (await userModel.exists({ _id: { $ne: user._id }, usernameLower: name.toLowerCase() })) {
            throw new AppError(409, 'Username is already taken');
        }
        user.username = name;
    }
    if (mail && mail !== user.email) {
        if (!password || !(await bcrypt.compare(password, user.password))) {
            throw new AppError(403, 'Enter your current password to change your email');
        }
        newEmail = mail;
        await otpModel.deleteOne({ user: user._id, purpose: 'email-change' });
        user.pendingEmail = mail;
    }
    if (bio !== undefined) user.bio = bio;

    if (!user.isModified() && !req.file) throw new AppError(400, 'Nothing to update');

    const oldPhotoId = user.profilePhotoId;
    let photo;
    if (req.file) {
        photo = await storage.upload(req.file, 'CommunityHub/profiles');
        user.profilePhoto = photo.url;
        user.profilePhotoId = photo.fileId;
    }

    try {
        await user.save();
    } catch (error) {
        await storage.remove(photo?.fileId);
        if (isDuplicateKey(error)) throw new AppError(409, 'Username is already taken');
        throw error;
    }
    if (photo) await storage.remove(oldPhotoId);

    if (newEmail) {
        if (await userModel.exists({ email: newEmail })) {
            // Same response either way, so this cannot be used to discover accounts
            await sendEmail(
                newEmail,
                'CommunityHub email change',
                'Someone tried to move their account to this address, which already has an account.'
            );
        } else {
            await issueOtp(user, 'email-change', newEmail);
        }
        await sendEmail(
            user.email,
            'Email change requested',
            'An email change was requested for your account. If this was not you, reset your password now.'
        );
    }

    return res.status(200).json({
        success: true,
        message: newEmail ? 'Saved. Confirm the code sent to your new email' : 'Account updated successfully',
        updatedAccount: ownFields(user)
    });
};

export const verifyEmailChange = async (req, res) => {
    const user = req.user;
    if (!user.pendingEmail) throw new AppError(400, 'No email change is pending');

    const record = await matchOtp(user._id, 'email-change', req.valid.body.otp);
    await useOtp(record);

    // Use the address the code was actually sent to
    user.email = record.target;
    user.pendingEmail = undefined;
    try {
        await user.save();
    } catch (error) {
        if (isDuplicateKey(error)) throw new AppError(409, 'That email is no longer available');
        throw error;
    }
    await revokeSessions(user._id, { except: req.sessionId });

    return res.status(200).json({ success: true, message: 'Email updated successfully' });
};

export const toggleAccountPrivacy = async (req, res) => {
    const userId = req.user._id;
    let isPrivate;

    await mongoose.connection.transaction(async (session) => {
        const user = await userModel.findById(userId).session(session);
        isPrivate = !user.isPrivate;
        user.isPrivate = isPrivate;

        // Going public accepts every pending request
        if (!isPrivate) {
            const pending = await followModel.find({ following: userId, status: 'pending' }).session(session);
            if (pending.length) {
                await followModel.updateMany(
                    { _id: { $in: pending.map((f) => f._id) } },
                    { status: 'accepted' },
                    { session }
                );
                await userModel.updateMany(
                    { _id: { $in: pending.map((f) => f.follower) } },
                    { $inc: { followingCount: 1 } },
                    { session }
                );
                user.followersCount += pending.length;
            }
        }
        await user.save({ session });
    });

    return res
        .status(200)
        .json({
            success: true,
            message: 'Privacy updated successfully',
            updatedAccount: ownFields(await userModel.findById(userId))
        });
};

export const deactivateAccount = async (req, res) => {
    await userModel.updateOne({ _id: req.user._id }, { active: false });
    await revokeSessions(req.user._id);
    clearRefreshCookie(res);

    return res
        .status(200)
        .json({
            success: true,
            message: 'Account deactivated. Log in again to reactivate it',
            updatedAccount: { ...ownFields(req.user), active: false }
        });
};

export const deleteAccount = async (req, res) => {
    await deleteUserData(req.user);
    clearRefreshCookie(res);

    return res.status(200).json({ success: true, message: 'Account deleted successfully' });
};
