import os from 'node:os';
import fs from 'node:fs/promises';
import multer from 'multer';
import { fileTypeFromFile } from 'file-type';
import { AppError } from '../utils/errors.js';

const MB = 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];

// Files stream to a temp directory instead of being held in memory
const single = (field, { types, imageLimit, videoLimit }) => {
    const upload = multer({
        storage: multer.diskStorage({ destination: os.tmpdir() }),
        limits: { fileSize: videoLimit ?? imageLimit, files: 1, fields: 30, fieldSize: 16 * 1024 }
    }).single(field);

    const inspect = async (req, res, next) => {
        if (!req.file) return next();

        const { path } = req.file;
        res.once('close', () => fs.unlink(path).catch(() => {}));

        // Detect the real type from the file contents, never trust the client
        const detected = await fileTypeFromFile(path);
        if (!detected || !types.includes(detected.mime)) throw new AppError(400, 'Unsupported file type');

        const isImage = detected.mime.startsWith('image/');
        if (isImage && req.file.size > imageLimit) throw new AppError(413, 'Image is too large');

        Object.assign(req.file, { mimetype: detected.mime, extension: detected.ext, isImage });
        return next();
    };

    return [upload, inspect];
};

export const fileUpload = single('post', {
    types: [...IMAGE_TYPES, ...VIDEO_TYPES],
    imageLimit: 10 * MB,
    videoLimit: 20 * MB
});
export const profilePhotoUpload = single('profilePhoto', { types: IMAGE_TYPES, imageLimit: 5 * MB });
