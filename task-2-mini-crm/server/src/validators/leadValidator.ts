import { z } from 'zod';
import { LEAD_SOURCES, LEAD_STATUSES } from '../types/lead.js';

const optionalTrimmedString = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Must be ${max} characters or fewer`)
    .optional()
    .transform((val) => val ?? '');

const isoDateOrNullSchema = z
  .union([z.string().trim(), z.null()])
  .optional()
  .transform((val) => {
    if (val === undefined) return undefined;
    if (val === null || val === '') return null;
    const parsed = new Date(val);
    if (Number.isNaN(parsed.getTime())) {
      return '__INVALID_DATE__';
    }
    return parsed.toISOString();
  })
  .refine((val) => val !== '__INVALID_DATE__', {
    message: 'Follow-up date must be a valid ISO date or datetime',
  });

export const createLeadSchema = z.object({
  fullName: z
    .string({ required_error: 'Full name is required' })
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(120, 'Full name must be 120 characters or fewer'),
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .email('Please provide a valid email address')
    .max(160, 'Email must be 160 characters or fewer')
    .transform((val) => val.toLowerCase()),
  phone: optionalTrimmedString(30),
  company: optionalTrimmedString(120),
  status: z.enum(LEAD_STATUSES).default('New'),
  source: z.enum(LEAD_SOURCES).default('Website'),
  assignedUser: optionalTrimmedString(120),
  notes: optionalTrimmedString(2000),
  followUpDate: isoDateOrNullSchema,
  followUpCompleted: z.boolean().optional().default(false),
});

export const updateLeadSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(120, 'Full name must be 120 characters or fewer')
      .optional(),
    email: z
      .string()
      .trim()
      .email('Please provide a valid email address')
      .max(160, 'Email must be 160 characters or fewer')
      .transform((val) => val.toLowerCase())
      .optional(),
    phone: z.string().trim().max(30, 'Phone must be 30 characters or fewer').optional(),
    company: z.string().trim().max(120, 'Company must be 120 characters or fewer').optional(),
    status: z.enum(LEAD_STATUSES).optional(),
    source: z.enum(LEAD_SOURCES).optional(),
    assignedUser: z
      .string()
      .trim()
      .max(120, 'Assigned user must be 120 characters or fewer')
      .optional(),
    notes: z.string().trim().max(2000, 'Notes must be 2000 characters or fewer').optional(),
    followUpDate: isoDateOrNullSchema,
    followUpCompleted: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const updateFollowUpSchema = z
  .object({
    followUpDate: isoDateOrNullSchema,
    followUpCompleted: z.boolean().optional(),
  })
  .refine(
    (data) => data.followUpDate !== undefined || data.followUpCompleted !== undefined,
    { message: 'Provide followUpDate and/or followUpCompleted' }
  );

export const createNoteSchema = z.object({
  content: z
    .string({ required_error: 'Note content is required' })
    .trim()
    .min(1, 'Note content cannot be empty')
    .max(2000, 'Note content must be 2000 characters or fewer'),
});

export const leadQuerySchema = z.object({
  search: z.string().trim().max(120).optional().default(''),
  status: z.union([z.enum(LEAD_STATUSES), z.literal('All')]).optional().default('All'),
  source: z.union([z.enum(LEAD_SOURCES), z.literal('All')]).optional().default('All'),
  followUpFilter: z
    .enum(['all', 'upcoming', 'overdue', 'completed'])
    .optional()
    .default('all'),
  sortBy: z.enum(['fullName', 'createdAt', 'followUpDate']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
});
