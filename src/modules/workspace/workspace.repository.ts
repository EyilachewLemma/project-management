import { prisma } from "../../config/prisma";
import type { WorkspaceDto } from "./workspace.validation";

export class WorkspaceRepository {
  async createWorkspace(dto: WorkspaceDto) {
    console.log("dto", dto);
    return prisma.workspace.create({
      data: dto,
    });
  }

  async getAllWorkspaces() {
    return prisma.workspace.findMany({
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async findWorkspaceById(workspaceId: string) {
    return prisma.workspace.findUnique({
      where: {
        id: workspaceId,
      },
    });
  }

  async findMembership(workspaceId: string, userId: string) {
    return prisma.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId,
          workspaceId,
        },
      },
    });
  }

  async createInvitation(data: {
    workspaceId: string;
    email: string;
    role: any; // WorkspaceRole enum
    invitedById: string;
    tokenHash: string;
    expiresAt: Date;
    message?: string | null;
  }) {
    return prisma.workspaceInvitation.create({
      data: {
        workspaceId: data.workspaceId,
        email: data.email,
        role: data.role,
        invitedById: data.invitedById,
        tokenHash: data.tokenHash,
        expiresAt: data.expiresAt,
        message: data.message || null,
      },
    });
  }

  async findInvitationByToken(tokenHash: string) {
    return prisma.workspaceInvitation.findUnique({
      where: { tokenHash },
      include: {
        workspace: true,
      },
    });
  }

  async updateInvitationStatus(
    id: string,
    status: any, // InvitationStatus enum
    dates: { acceptedAt?: Date; declinedAt?: Date; cancelledAt?: Date } = {}
  ) {
    return prisma.workspaceInvitation.update({
      where: { id },
      data: {
        status,
        acceptedAt: dates.acceptedAt || null,
        declinedAt: dates.declinedAt || null,
        cancelledAt: dates.cancelledAt || null,
      },
    });
  }

  async addMember(workspaceId: string, userId: string, roleId: string) {
    return prisma.workspaceMember.create({
      data: {
        workspaceId,
        userId,
        roleId,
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

  async findInvitationsByWorkspace(workspaceId: string) {
    return prisma.workspaceInvitation.findMany({
      where: { workspaceId, status: "PENDING" },
      orderBy: { createdAt: "desc" },
    });
  }

  async findMembersByWorkspace(workspaceId: string) {
    return prisma.workspaceMember.findMany({
      where: { workspaceId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        role: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }
}

export const workspaceRepository = new WorkspaceRepository();