import {z} from 'zod';

export const createProjectSchema = z.object({
    name: z.string().trim().min(1, 'Project name is required').max(100),
    description: z.string().trim().max(500).optional(),
})
export type CreateProjectDto = z.infer<typeof createProjectSchema>;

export const updateProjectSchema = z.object({
    name: z.string().trim().min(1, 'Project name is required').max(100).optional(),
    description: z.string().trim().max(500).optional(),
}).refine((data) => Object.keys(data).length > 0, 'At least one field must be provided');

export type UpdateProjectDto = z.infer<typeof updateProjectSchema>;