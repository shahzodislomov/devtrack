import { z } from 'zod';
export const addMemberSchema = z.object({
    email: z.string().trim().email('Invalid email address').transform((email) => email.toLowerCase()),
    role: z.enum(['ADMIN', 'MEMBER']).optional(),
})

export const changeMemberRoleSchema = z.object({
    role: z.enum(['ADMIN', 'MEMBER']),
})

export type AddMemberDto = z.infer<typeof addMemberSchema>;
export type ChangeMemberRoleDto = z.infer<typeof changeMemberRoleSchema>;