import crypto from 'node:crypto';
import otpModel from '../models/otp.model.js';
import { sendEmail } from './nodemailer.service.js';
import { env } from '../config/env.js';
import { generateOtp, hashOtp } from '../utils/security.js';
import { AppError } from '../utils/errors.js';

const MAX_ATTEMPTS = 5;
const RESEND_COOLDOWN_MS = 60 * 1000;

const templates = {
    verify: ['Verify your CommunityHub account', 'Use this code to verify your new account'],
    reset: ['Reset your CommunityHub password', 'Use this code to reset your password'],
    'email-change': ['Confirm your new email address', 'Use this code to confirm your new email address']
};

export const issueOtp = async (user, purpose, to = user.email) => {
    // A new address must always get its own code, so email changes skip the cooldown
    if (purpose !== 'email-change') {
        const recent = await otpModel.exists({
            user: user._id,
            purpose,
            createdAt: { $gt: new Date(Date.now() - RESEND_COOLDOWN_MS) }
        });
        if (recent) return;
    }

    const otp = generateOtp();
    await otpModel.deleteOne({ user: user._id, purpose });
    const record = await otpModel.create({
        user: user._id,
        purpose,
        otp: hashOtp(otp),
        target: to,
        expiresAt: new Date(Date.now() + env.OTP_EXPIRES_IN_MINUTES * 60 * 1000)
    });

    const [subject, intro] = templates[purpose];
    try {
        await sendEmail(
            to,
            subject,
            `Hi ${user.username},\n\n${intro}: ${otp}\n\nIt expires in ${env.OTP_EXPIRES_IN_MINUTES} minutes. If you did not request it, you can ignore this email.`
        );
    } catch (error) {
        await otpModel.deleteOne({ _id: record._id });
        throw error;
    }
};

const invalid = () => new AppError(400, 'Invalid or expired OTP');

// Counts the attempt atomically before comparing, so parallel guesses cannot exceed the limit
export const matchOtp = async (userId, purpose, otp) => {
    const record = await otpModel.findOneAndUpdate(
        { user: userId, purpose, expiresAt: { $gt: new Date() }, attempts: { $lt: MAX_ATTEMPTS } },
        { $inc: { attempts: 1 } },
        { returnDocument: 'after' }
    );

    if (!record || !crypto.timingSafeEqual(Buffer.from(record.otp), Buffer.from(hashOtp(otp)))) throw invalid();
    return record;
};

// Single use: only one request can delete the record
export const useOtp = async (record) => {
    const { deletedCount } = await otpModel.deleteOne({ _id: record._id, otp: record.otp });
    if (!deletedCount) throw invalid();
};
