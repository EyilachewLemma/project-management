import { z } from "zod";

export const workspaceSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters").max(100, "Name must be at most 100 characters"),
  slug: z.string().min(3, "Slug must be at least 3 characters").max(100, "Slug must be at most 100 characters"),
  description: z.string().min(10, "Description must be at least 10 characters").max(100, "Description must be at most 100 characters"),
  ownerId: z.string().min(1, "Owner id is required"),
  ownerName: z.string().min(3, "Owner Name must be at least 3 characters").max(100, "Owner Name must be at most 100 characters"),
  ownerEmail: z.string().email("Invalid email address"),
});

export const inviteUserSchema = z.object({
  email: z.string().email("Invalid email address"),
  role: z.enum(["ADMIN", "MEMBER"]).default("MEMBER"),
  message: z.string().max(500, "Message must be at most 500 characters").optional(),
});

export type WorkspaceDto = z.infer<typeof workspaceSchema>;
export type InviteUserDto = z.infer<typeof inviteUserSchema>;