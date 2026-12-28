import mongoose from 'mongoose';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime.js';
dayjs.extend(relativeTime);

export const timeAgo = (date) => dayjs(date).fromNow();

const postSchema = new mongoose.Schema(
    {
        title: { type: String, default: '', maxlength: 100 },
        caption: { type: String, default: '', maxlength: 2200 },
        creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        tags: { type: [{ type: String, trim: true, lowercase: true, maxlength: 30 }], default: [] },
        fileUrl: { type: String, required: true },
        fileId: { type: String, default: '' },
        likeCount: { type: Number, default: 0 },
        commentCount: { type: Number, default: 0 },
        isEdited: { type: Boolean, default: false },
        location: { type: String, lowercase: true, default: '', maxlength: 100 }
    },
    { timestamps: true }
);

postSchema.index({ createdAt: -1 });
postSchema.index({ creator: 1, createdAt: -1 });
postSchema.index({ tags: 1, createdAt: -1 });
postSchema.index({ location: 1, createdAt: -1 });
postSchema.index({ title: 'text', caption: 'text', tags: 'text', location: 'text' });

export default mongoose.model('Post', postSchema);
