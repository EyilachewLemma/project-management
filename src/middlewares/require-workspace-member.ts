import type { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError";
import { workspaceRepository } from "../modules/workspace/workspace.repository";

export const requireWorkspaceMember = async (req: Request,res: Response,next: NextFunction,) => {
  const userId = req.user?.id;

  const rawWorkspaceId = req.params.workspaceId;
  const workspaceId = Array.isArray(rawWorkspaceId) ? rawWorkspaceId[0] : rawWorkspaceId;

  if (!userId) {
    throw new ApiError(401, "Unauthorized");
  }

  if (!workspaceId) {
    throw new ApiError(400, "Workspace id missing");
  }
  
 
  const membership = await workspaceRepository.findMembership(workspaceId, userId );

  if (!membership) {
    throw new ApiError(403, "Workspace access denied");
  }

  req.workspaceMember = {
    userId: membership.userId,
    roleId: membership.roleId,
    workspaceId: membership.workspaceId,
  };

  next();
 
};
