import { z } from "zod";
import { TaskStatus, TaskType, Priority } from "../../generated/prisma";

export const createTaskSchema = z.object({
  projectId: z.string().uuid("Invalid project ID"),
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(150, "Title must be at most 150 characters"),
  description: z
    .string()
    .max(1000, "Description must be at most 1000 characters")
    .optional(),
  status: z.nativeEnum(TaskStatus).default(TaskStatus.TODO),
  type: z.nativeEnum(TaskType).default(TaskType.TASK),
  priority: z.nativeEnum(Priority).default(Priority.MEDIUM),
  assigneeId: z.string().uuid("Invalid assignee ID"),
  due_date: z.string().datetime("Invalid due date format"),
});

export const updateTaskSchema = createTaskSchema
  .partial()
  .omit({ projectId: true });

export type CreateTaskDto = z.infer<typeof createTaskSchema>;
export type UpdateTaskDto = z.infer<typeof updateTaskSchema>;
