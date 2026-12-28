import { z } from 'zod';

// Invalid input falls back to the default; limit is always between 1 and 30
export const paginationShape = {
    page: z.coerce.number().int().min(1).max(10000).catch(1),
    limit: z.coerce
        .number()
        .int()
        .min(1)
        .catch(10)
        .transform((n) => Math.min(n, 30))
};

export const skipFor = ({ page, limit }) => (page - 1) * limit;

export const buildPagination = ({ page, limit }, total, totalKey) => {
    const totalPages = Math.ceil(total / limit);
    return {
        currentPage: page,
        totalPages,
        [totalKey]: total,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
        hasPreviousPage: page > 1
    };
};
