import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
        username: { type: String, required: true, unique: true, trim: true, minlength: 3, maxlength: 20 },
        usernameLower: { type: String, index: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        pendingEmail: { type: String, lowercase: true, trim: true },
        password: { type: String, required: true },
        verified: { type: Boolean, default: false },
        // TTL: unverified accounts are removed automatically, freeing the username and email
        unverifiedExpiresAt: { type: Date, expires: 0 },
        profilePhoto: { type: String, default: '' },
        profilePhotoId: { type: String, default: '' },
        bio: { type: String, maxlength: 150, default: '' },
        isPrivate: { type: Boolean, default: false },
        postsCount: { type: Number, default: 0 },
        followersCount: { type: Number, default: 0 },
        followingCount: { type: Number, default: 0 },
        active: { type: Boolean, default: true }
    },
    { timestamps: true }
);

userSchema.pre('validate', function () {
    if (this.username) this.usernameLower = this.username.toLowerCase();
});
userSchema.index({ isPrivate: 1 });
userSchema.index({ active: 1 });

export default mongoose.model('User', userSchema);
