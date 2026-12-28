import fs from 'node:fs';
import ImageKit from '@imagekit/nodejs';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { AppError } from '../utils/errors.js';

const client = new ImageKit({ privateKey: env.IMAGE_KIT_KEY });

// Exposed as an object so tests can replace the network calls
export const storage = {
    async upload(file, folder) {
        try {
            const { url, fileId } = await client.files.upload({
                file: fs.createReadStream(file.path),
                fileName: `${Date.now()}.${file.extension}`,
                folder
            });
            return { url, fileId };
        } catch (error) {
            logger.error({ err: error }, 'Upload failed');
            throw new AppError(502, 'File upload failed, please try again');
        }
    },

    // Best effort: a failed cleanup must not fail the request
    async remove(fileId) {
        if (!fileId) return;
        try {
            await client.files.delete(fileId);
        } catch (error) {
            logger.error({ err: error, fileId }, 'File deletion failed');
        }
    }
};
