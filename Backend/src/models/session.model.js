import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        refreshToken: { type: String, required: true },
        ip: { type: String, default: 'Unknown' },
        userAgent: { type: String, default: 'Unknown', maxlength: 512 },
        revoked: { type: Boolean, default: false },
        expiresAt: { type: Date, required: true, expires: 0 }
    },
    { timestamps: true }
);

sessionSchema.index({ user: 1, revoked: 1 });

export default mongoose.model('Session', sessionSchema);
