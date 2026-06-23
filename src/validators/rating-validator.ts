import { z } from 'zod';

export const getAverageRatingSchema = z.object({
  query: z.object({
    novel_id: z.coerce.number({ message: 'novel_id query parameter is required' }).int().positive(),
  }),
});

export const userRatingActionSchema = z.object({
  query: z.object({
    parameter: z.enum(['1', '2']).optional(),
  }),
  body: z.object({
    novelId: z.coerce.number({ message: 'novelId is required in request body' }).int().positive(),
    userRating: z.coerce.number().min(0.0).max(5.0).optional(),
  }),
}).superRefine((val, ctx) => {
  if (val.query.parameter === '2' && (val.body.userRating === undefined || val.body.userRating === null)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'userRating is required in request body for parameter=2',
      path: ['body', 'userRating'],
    });
  }
});
