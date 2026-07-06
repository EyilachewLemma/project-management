import { projectRepository } from "./project.repository";
import type { ProjectDto } from "./project.validation";
import { prisma } from "../../config/prisma";
import { ApiError } from "../../utils/ApiError";

export class ProjectService {
  async createProject(dto: ProjectDto) {
    // Verify workspace exists
    const workspace = await prisma.workspace.findUnique({
      where: { id: dto.workspaceId },
    });
    if (!workspace) {
      throw new ApiError(404, "Workspace not found");
    }

    // Verify manager exists
    const manager = await prisma.user.findUnique({
      where: { id: dto.manager_id },
    });
    if (!manager) {
      throw new ApiError(404, "Manager not found");
    }

    const project = await projectRepository.createProject(dto);

    // Automatically add the manager as a project member
    await projectRepository.addMember(project.id, dto.manager_id);

    return project;
  }

  async getProjects() {
    return projectRepository.getProjects();
  }

  async updateProject(data: any) {
    const project = await projectRepository.findProjectById(data.id);
    if (!project) {
      throw new ApiError(404, "Project not found");
    }
    return projectRepository.updateProject(data);
  }

  async addMember(projectId: string, userId: string, currentUserId: string) {
    const project = await projectRepository.findProjectById(projectId);
    if (!project) {
      throw new ApiError(404, "Project not found");
    }

    // Verify permissions: only project manager or workspace owner can add members
    if (project.manager_id !== currentUserId && project.workspace.ownerId !== currentUserId) {
      throw new ApiError(403, "You do not have permission to add members to this project");
    }

    // Verify user is a member of the workspace
    const workspaceMember = await prisma.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId,
          workspaceId: project.workspaceId,
        },
      },
    });
    if (!workspaceMember) {
      throw new ApiError(400, "User must be a member of the workspace to be added to the project");
    }

    // Check if already a member
    const existingMember = await projectRepository.findMembership(projectId, userId);
    if (existingMember) {
      throw new ApiError(400, "User is already a member of this project");
    }

    return projectRepository.addMember(projectId, userId);
  }

  async removeMember(projectId: string, userId: string, currentUserId: string) {
    const project = await projectRepository.findProjectById(projectId);
    if (!project) {
      throw new ApiError(404, "Project not found");
    }

    // Verify permissions: only project manager or workspace owner can remove members
    if (project.manager_id !== currentUserId && project.workspace.ownerId !== currentUserId) {
      throw new ApiError(403, "You do not have permission to remove members from this project");
    }

    // Check if member exists
    const existingMember = await projectRepository.findMembership(projectId, userId);
    if (!existingMember) {
      throw new ApiError(404, "Member not found in this project");
    }

    await projectRepository.removeMember(projectId, userId);
    return { success: true, message: "Member removed from project" };
  }

  async getMembers(projectId: string, currentUserId: string) {
    const project = await projectRepository.findProjectById(projectId);
    if (!project) {
      throw new ApiError(404, "Project not found");
    }

    // Verify user is a member of the workspace
    const workspaceMember = await prisma.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId: currentUserId,
          workspaceId: project.workspaceId,
        },
      },
    });
    if (!workspaceMember && project.workspace.ownerId !== currentUserId) {
      throw new ApiError(403, "Access denied");
    }

    return projectRepository.findMembersByProject(projectId);
  }
}

export const projectService = new ProjectService();