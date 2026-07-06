import type { Request, Response } from "express";
import { workspaceService } from "./workspace.service";

export class WorkspaceController {
  async createWorkspace(req: Request, res: Response) {
    const data = await workspaceService.createWorkspace(req.body);
    return res.status(201).json({
      success: true,
      data,
    });
  }

  async getAllWorkspaces(req: Request, res: Response) {
    const data = await workspaceService.getAllWorkspaces();
    return res.status(200).json({
      success: true,
      data,
    });
  }

  async inviteUser(req: Request, res: Response) {
    const { id } = req.params;
    const invitedById = req.user?.id;
    if (!invitedById) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const result = await workspaceService.inviteUser(id as string, invitedById, req.body);
    return res.status(200).json({
      success: true,
      message: "Invitation sent successfully",
      data: result,
    });
  }

  async acceptInvitation(req: Request, res: Response) {
    const { token } = req.params;
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const member = await workspaceService.acceptInvitation(token as string, userId);
    return res.status(200).json({
      success: true,
      message: "Invitation accepted successfully",
      data: member,
    });
  }

  async declineInvitation(req: Request, res: Response) {
    const { token } = req.params;
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const result = await workspaceService.declineInvitation(token as string, userId);
    return res.status(200).json({
      success: true,
      data: result,
    });
  }

  async getInvitations(req: Request, res: Response) {
    const { id } = req.params;
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const invitations = await workspaceService.getInvitations(id as string, userId);
    return res.status(200).json({
      success: true,
      data: invitations,
    });
  }

  async getMembers(req: Request, res: Response) {
    const { id } = req.params;
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const members = await workspaceService.getMembers(id as string, userId);
    return res.status(200).json({
      success: true,
      data: members,
    });
  }
}

export const workspaceController = new WorkspaceController();