import { AppError } from '../utils/errors.js';

// Parsed, trusted values are exposed on req.valid
export const validate = (schemas) => (req, res, next) => {
    req.valid = {};

    for (const [part, schema] of Object.entries(schemas)) {
        const result = schema.safeParse(req[part] ?? {});
        if (!result.success) {
            return next(new AppError(400, result.error.issues[0].message));
        }
        req.valid[part] = result.data;
    }

    return next();
};
