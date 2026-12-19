import multer from 'multer';

const storage = multer.memoryStorage();

const upload = multer({ 
    storage,
    limits: {
        fileSize: 20 * 1024 * 1024 
    }
});

export const fileUpload = upload.single('post');
export const profilePhotoUpload = upload.single('profilePhoto');