const { z } = require('zod');

const createNoteSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must not exceed 200 characters'),
  content: z.string().max(5000, 'Content must not exceed 5000 characters').optional().default(''),
  category: z.string().optional().default('General'),
  tags: z.array(z.string()).optional().default([]),
  status: z.enum(['active', 'archived', 'draft']).optional().default('active'),
  isPinned: z.boolean().optional().default(false),
});

const updateNoteSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must not exceed 200 characters')
    .optional(),
  content: z.string().max(5000, 'Content must not exceed 5000 characters').optional(),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
  status: z.enum(['active', 'archived', 'draft']).optional(),
  isPinned: z.boolean().optional(),
});

const noteQuerySchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  status: z.enum(['active', 'archived', 'draft']).optional(),
  tags: z.string().optional(),
  sort: z.enum(['createdAt', '-createdAt', 'title', '-title', 'updatedAt', '-updatedAt']).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

module.exports = { createNoteSchema, updateNoteSchema, noteQuerySchema };
