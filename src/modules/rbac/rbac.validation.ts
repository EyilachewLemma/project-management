import {z} from "zod";

export const roleSchema = z.object({
    name: z.string().min(3, "Name must be at least 3 characters").max(100, "Name must be at most 100 characters"),
    description: z.string().max(100, "Description must be at most 100 characters").optional(),
    isSystem: z.boolean().optional(),
    workspaceId: z.string().optional(),
  });

  export type RoleDto = z.infer<typeof roleSchema>;