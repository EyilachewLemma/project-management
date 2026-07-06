import { prisma } from "../../config/prisma";
import { Priority, ProjectStatus } from "../../generated/prisma";
import type { ProjectDto } from "./project.validation";

export class ProjectRepository {
  async createProject(dto: ProjectDto) {
    return prisma.project.create({
      data: dto,
    });
  }

  async getProjects() {
    return prisma.project.findMany({
      include: {
        project_manager: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async findProjectById(id: string) {
    return prisma.project.findUnique({
      where: { id },
      include: {
        workspace: true,
      },
    });
  }

  async updateProject(data: {
    id: string;
    name: string;
    description: string;
    priority: Priority;
    status: ProjectStatus;
    start_date: Date;
    end_date: Date;
    manager_id: string;
    workspaceId: string;
    progress: number;
  }) {
    return prisma.project.update({
      where: { id: data.id },
      data,
    });
  }

  async addMember(projectId: string, userId: string) {
    return prisma.projectMember.create({
      data: {
        projectId,
        userId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async removeMember(projectId: string, userId: string) {
    return prisma.projectMember.delete({
      where: {
        userId_projectId: {
          userId,
          projectId,
        },
      },
    });
  }

  async findMembersByProject(projectId: string) {
    return prisma.projectMember.findMany({
      where: { projectId },
      include: {
        user: {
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

  async findMembership(projectId: string, userId: string) {
    return prisma.projectMember.findUnique({
      where: {
        userId_projectId: {
          userId,
          projectId,
        },
      },
    });
  }
}

export const projectRepository = new ProjectRepository();