import { z } from 'zod';

const emailSchema = z.string().trim().email('Invalid email address').transform((email) => email.toLowerCase());

export const signUpSchema = z.object({
    name: z.string().trim().min(1, 'Name is required').max(100),
    email: emailSchema,
    password: z.string().min(12).max(128),
});
export type SignUpDto = z.infer<typeof signUpSchema>;

export const signInSchema = z.object({
    email: emailSchema,
    password: z.string().min(1).max(128),
});
export type SignInDto = z.infer<typeof signInSchema>;