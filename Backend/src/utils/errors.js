export class AppError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

export const isDuplicateKey = (error) => error?.code === 11000;
