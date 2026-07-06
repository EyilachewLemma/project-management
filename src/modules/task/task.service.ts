import { taskRepository } from "./task.repository";
import { prisma } from "../../config/prisma";
import { ApiError } from "../../utils/ApiError";
import type { CreateTaskDto, UpdateTaskDto } from "./task.validation";

export class TaskService {
  async createTask(dto: CreateTaskDto) {
    // 1. Verify project exists
    const project = await prisma.project.findUnique({
      where: { id: dto.projectId },
    });
    if (!project) {
      throw new ApiError(404, "Project not found");
    }

    // 2. Verify assignee exists
    const assignee = await prisma.user.findUnique({
      where: { id: dto.assigneeId },
    });
    if (!assignee) {
      throw new ApiError(404, "Assignee not found");
    }

    return taskRepository.createTask(dto);
  }
 async getAllTasks() {
    return taskRepository.findAllTasks();
  }
  async getTaskById(id: string) {
    const task = await taskRepository.findTaskById(id);
    if (!task) {
      throw new ApiError(404, "Task not found");
    }
    return task;
  }

  async getTasksByProject(projectId: string) {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!project) {
      throw new ApiError(404, "Project not found");
    }
    return taskRepository.findTasksByProject(projectId);
  }

  async updateTask(id: string, dto: UpdateTaskDto) {
    const task = await taskRepository.findTaskById(id);
    if (!task) {
      throw new ApiError(404, "Task not found");
    }

    if (dto.assigneeId) {
      const assignee = await prisma.user.findUnique({
        where: { id: dto.assigneeId },
      });
      if (!assignee) {
        throw new ApiError(404, "Assignee not found");
      }
    }

    return taskRepository.updateTask(id, dto);
  }

  async deleteTask(id: string, deletedById?: string) {
    const task = await taskRepository.findTaskById(id);
    if (!task) {
      throw new ApiError(404, "Task not found");
    }
    return taskRepository.deleteTask(id, deletedById);
  }
}

export const taskService = new TaskService();
