import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
        comment: { type: String, required: true, trim: true, maxlength: 1000 },
        edited: { type: Boolean, default: false }
    },
    { timestamps: true }
);

commentSchema.index({ post: 1, createdAt: -1 });
commentSchema.index({ user: 1 });

export default mongoose.model('Comment', commentSchema);
