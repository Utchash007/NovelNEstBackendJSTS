import { z } from 'zod';

export const upsertBookmarkSchema = z.object({
  body: z.object({
    novelId: z.coerce.number({ message: 'novelId is required' }).int().positive(),
    chapterNo: z.coerce.number({ message: 'chapterNo is required' }).int().positive(),
  }),
});

export const getBookmarkSchema = z.object({
  query: z.object({
    id: z.coerce.number().int().positive().optional(),
    novel_id: z.coerce.number().int().positive().optional(),
  }),
});

export const getSpecificBookmarkSchema = z.object({
  query: z.object({
    id: z.coerce.number().int().positive().optional(),
    novel_id: z.coerce.number({ message: 'novel_id query parameter is required' }).int().positive(),
  }),
});
