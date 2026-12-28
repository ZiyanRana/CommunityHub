import mongoose from 'mongoose';

const otpSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        otp: { type: String, required: true },
        purpose: { type: String, enum: ['verify', 'reset', 'email-change'], required: true },
        // For email changes: the address the code was sent to
        target: { type: String },
        attempts: { type: Number, default: 0 },
        expiresAt: { type: Date, required: true, expires: 0 }
    },
    { timestamps: true }
);

otpSchema.index({ user: 1, purpose: 1 }, { unique: true });

export default mongoose.model('OTP', otpSchema);
