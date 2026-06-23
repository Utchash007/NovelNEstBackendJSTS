import { z } from 'zod';

export const logHistorySchema = z.object({
  body: z.object({
    novelId: z.coerce.number({ message: 'novelId is required' }).int().positive(),
    chapterNo: z.coerce.number({ message: 'chapterNo is required' }).int().positive(),
  }),
});

export const getHistorySchema = z.object({
  query: z.object({
    id: z.coerce.number().int().positive().optional(),
  }),
});
