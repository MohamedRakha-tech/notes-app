import { z } from 'zod';

export const noteSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must not exceed 200 characters'),
  content: z.string().max(5000, 'Content must not exceed 5000 characters').default(''),
  category: z.string().min(1, 'Category is required').default('General'),
  tags: z.array(z.string()).default([]),
  status: z.enum(['active', 'archived', 'draft']).default('active'),
  isPinned: z.boolean().default(false),
});
