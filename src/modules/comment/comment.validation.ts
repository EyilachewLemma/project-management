import { z } from "zod";

export const createCommentSchema = z.object({
  taskId: z.string().uuid("Invalid task ID"),
  parentCommentId: z.string().uuid("Invalid parent comment ID").optional(),
  content: z.string().min(1, "Content cannot be empty").or(z.record(z.string(), z.any())),
});

export const updateCommentSchema = z.object({
  content: z.string().min(1, "Content cannot be empty").or(z.record(z.string(), z.any())),
});

export type CreateCommentDto = z.infer<typeof createCommentSchema>;
export type UpdateCommentDto = z.infer<typeof updateCommentSchema>;
