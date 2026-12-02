import { z } from 'zod';

export const updateUserSchema = z.object({
    name: z.string().trim().min(2).max(100).optional(),
    email: z.string().trim().email().transform((email) => email.toLowerCase()).optional(),
    password: z.string().min(12).max(128).optional(),
}).refine((data) => Object.keys(data).length > 0, 'At least one field must be provided');

export type UpdateUserDto = z.infer<typeof updateUserSchema>;