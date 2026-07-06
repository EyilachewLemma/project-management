import type { Request, Response } from "express";
import { projectService } from "./project.services";

export class ProjectController {
  async createProject(req: Request, res: Response) {
    const project = await projectService.createProject(req.body);
    res.status(201).json({
      status: true,
      message: "Project created successfully",
      data: project,
    });
  }

  async getProjects(req: Request, res: Response) {
    const project = await projectService.getProjects();
    res.status(200).json({
      status: true,
      message: "Projects retrieved successfully",
      data: project,
    });
  }

  async updateProject(req: Request, res: Response) {
    const project = await projectService.updateProject(req.body);
    res.status(200).json({
      status: true,
      message: "Project updated successfully",
      data: project,
    });
  }

  async addMember(req: Request, res: Response) {
    const { id } = req.params;
    const { userId } = req.body;
    const currentUserId = req.user?.id;
    if (!currentUserId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const member = await projectService.addMember(id as string, userId, currentUserId);
    res.status(201).json({
      status: true,
      message: "Member added to project successfully",
      data: member,
    });
  }

  async removeMember(req: Request, res: Response) {
    const { id, userId } = req.params;
    const currentUserId = req.user?.id;
    if (!currentUserId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const result = await projectService.removeMember(id as string, userId as string, currentUserId);
    res.status(200).json({
      status: true,
      message: "Member removed from project successfully",
      data: result,
    });
  }

  async getMembers(req: Request, res: Response) {
    const { id } = req.params;
    const currentUserId = req.user?.id;
    if (!currentUserId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const members = await projectService.getMembers(id as string, currentUserId);
    res.status(200).json({
      status: true,
      data: members,
    });
  }
}

export const projectController = new ProjectController();