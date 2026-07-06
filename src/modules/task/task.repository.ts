import { prisma } from "../../config/prisma";
import type { CreateTaskDto, UpdateTaskDto } from "./task.validation";

export class TaskRepository {
  async createTask(dto: CreateTaskDto) {
    return prisma.task.create({
      data: {
        projectId: dto.projectId,
        title: dto.title,
        description: dto.description || null,
        status: dto.status,
        type: dto.type,
        priority: dto.priority,
        assigneeId: dto.assigneeId,
        due_date: new Date(dto.due_date),
      },
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    });
  }
async findAllTasks() {
    return prisma.task.findMany({
      where: { deletedAt: null },
    });
  }
  async findTaskById(id: string) {
    return prisma.task.findUnique({
      where: { id },
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        project: {
          select: {
            id: true,
            name: true,
            workspaceId: true,
          },
        },
      },
    });
  }

  async findTasksByProject(projectId: string) {
    return prisma.task.findMany({
      where: { projectId, deletedAt: null },
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async updateTask(id: string, dto: UpdateTaskDto) {
    const data: any = {};
    if (dto.title !== undefined) data.title = dto.title;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.status !== undefined) data.status = dto.status;
    if (dto.type !== undefined) data.type = dto.type;
    if (dto.priority !== undefined) data.priority = dto.priority;
    if (dto.assigneeId !== undefined) data.assigneeId = dto.assigneeId;
    if (dto.due_date !== undefined) data.due_date = new Date(dto.due_date);

    return prisma.task.update({
      where: { id },
      data,
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    });
  }

  async deleteTask(id: string, deletedById?: string) {
    // Soft delete
    return prisma.task.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        deletedById: deletedById || null,
      },
    });
  }
}

export const taskRepository = new TaskRepository();
