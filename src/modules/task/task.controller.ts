import type { Request, Response } from "express";
import { taskService } from "./task.service";

export class TaskController {
  async createTask(req: Request, res: Response) {
    const task = await taskService.createTask(req.body);
    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: task,
    });
  }
  async getAllTasks(req: Request, res: Response) {
    const tasks = await taskService.getAllTasks();
    return res.status(200).json({
      success: true,
      data: tasks,
    });
  }
  async getTaskById(req: Request, res: Response) {
    const { id } = req.params;
    const task = await taskService.getTaskById(id as string);
    return res.status(200).json({
      success: true,
      data: task,
    });
  }

  async getTasksByProject(req: Request, res: Response) {
    const { projectId } = req.params;
    const tasks = await taskService.getTasksByProject(projectId as string);
    return res.status(200).json({
      success: true,
      data: tasks,
    });
  }

  async updateTask(req: Request, res: Response) {
    const { id } = req.params;
    const task = await taskService.updateTask(id as string, req.body);
    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: task,
    });
  }

  async deleteTask(req: Request, res: Response) {
    const { id } = req.params;
    const userId = req.user?.id;
    await taskService.deleteTask(id as string, userId);
    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  }
}

export const taskController = new TaskController();
