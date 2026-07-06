import { ApiError } from "../../utils/ApiError";
import { workspaceRepository } from "./workspace.repository";
import type { WorkspaceDto, InviteUserDto } from "./workspace.validation";
import { tokenService } from "../../services/token.service";
import { emailService } from "../../services/email.services";
import { env } from "../../config/env";
import { prisma } from "../../config/prisma";
import { addDays } from "date-fns";

export class WorkspaceService {
  async createWorkspace(dto: WorkspaceDto) {
    const workspace = await workspaceRepository.createWorkspace(dto);

    // Automatically add the owner as an Admin member of the workspace
    let adminRole = await prisma.role.findUnique({ where: { name: "Admin" } });
    if (!adminRole) {
      adminRole = await prisma.role.create({
        data: { name: "Admin", description: "Administrator role", isSystem: true },
      });
    }

    await workspaceRepository.addMember(workspace.id, dto.ownerId, adminRole.id);
    return workspace;
  }

  async getAllWorkspaces() {
    return workspaceRepository.getAllWorkspaces();
  }

  async inviteUser(workspaceId: string, invitedById: string, dto: InviteUserDto) {
    // 1. Verify workspace exists
    const workspace = await workspaceRepository.findWorkspaceById(workspaceId);
    if (!workspace) {
      throw new ApiError(404, "Workspace not found");
    }

    // 2. Verify inviter is a member of the workspace
    const membership = await workspaceRepository.findMembership(workspaceId, invitedById);
    if (!membership && workspace.ownerId !== invitedById) {
      throw new ApiError(403, "You do not have permission to invite users to this workspace");
    }

    // 3. Generate invitation token
    const token = tokenService.generateToken();
    const tokenHash = tokenService.hashToken(token);
    const expiresAt = addDays(new Date(), 7);

    // 4. Create invitation
    const invitation = await workspaceRepository.createInvitation({
      workspaceId,
      email: dto.email,
      role: dto.role,
      invitedById,
      tokenHash,
      expiresAt,
      message: dto.message || null,
    });

    // 5. Send invitation email
    const inviteUrl = `${env.FRONTEND_URL}/workspaces/invitations/accept?token=${token}`;
    const emailHtml = `
      <p>You have been invited to join the workspace <strong>${workspace.name}</strong>.</p>
      ${dto.message ? `<p>Message: "${dto.message}"</p>` : ""}
      <p><a href="${inviteUrl}">Click here to accept the invitation</a></p>
    `;
    try {
      await emailService.sendEmail(dto.email, `Invitation to join ${workspace.name}`, emailHtml);
    } catch (error) {
      console.error("Failed to send invitation email:", error);
    }

    return { invitation, token }; // Return token for testing/development convenience
  }

  async acceptInvitation(token: string, userId: string) {
    const tokenHash = tokenService.hashToken(token);
    const invitation = await workspaceRepository.findInvitationByToken(tokenHash);

    if (!invitation) {
      throw new ApiError(404, "Invitation not found");
    }

    if (invitation.status !== "PENDING") {
      throw new ApiError(400, `Invitation is already ${invitation.status.toLowerCase()}`);
    }

    if (invitation.expiresAt < new Date()) {
      await workspaceRepository.updateInvitationStatus(invitation.id, "EXPIRED");
      throw new ApiError(400, "Invitation has expired");
    }

    // Find or create the role
    const roleName = invitation.role === "ADMIN" ? "Admin" : "Member";
    let role = await prisma.role.findUnique({ where: { name: roleName } });
    if (!role) {
      role = await prisma.role.create({
        data: { name: roleName, description: `${roleName} role`, isSystem: true },
      });
    }

    // Add member to workspace
    const member = await workspaceRepository.addMember(invitation.workspaceId, userId, role.id);

    // Update invitation status
    await workspaceRepository.updateInvitationStatus(invitation.id, "ACCEPTED", {
      acceptedAt: new Date(),
    });

    return member;
  }

  async declineInvitation(token: string, userId: string) {
    const tokenHash = tokenService.hashToken(token);
    const invitation = await workspaceRepository.findInvitationByToken(tokenHash);

    if (!invitation) {
      throw new ApiError(404, "Invitation not found");
    }

    if (invitation.status !== "PENDING") {
      throw new ApiError(400, `Invitation is already ${invitation.status.toLowerCase()}`);
    }

    await workspaceRepository.updateInvitationStatus(invitation.id, "DECLINED", {
      declinedAt: new Date(),
    });

    return { success: true, message: "Invitation declined" };
  }

  async getInvitations(workspaceId: string, userId: string) {
    const membership = await workspaceRepository.findMembership(workspaceId, userId);
    if (!membership) {
      throw new ApiError(403, "Access denied");
    }
    return workspaceRepository.findInvitationsByWorkspace(workspaceId);
  }

  async getMembers(workspaceId: string, userId: string) {
    const membership = await workspaceRepository.findMembership(workspaceId, userId);
    if (!membership) {
      throw new ApiError(403, "Access denied");
    }
    return workspaceRepository.findMembersByWorkspace(workspaceId);
  }
}

export const workspaceService = new WorkspaceService();