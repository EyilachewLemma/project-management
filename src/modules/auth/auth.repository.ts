import { prisma } from "../../config/prisma";
import { UserTypes } from "../../generated/prisma";

export class AuthRepository {
  async findUserById(userId: string) {
    return prisma.user.findUnique({
      where: {
        id: userId,
      },

      include: {
        role: {
          include: {
            rolePermissions: {
              include: {
                permission: true,
              },
            },
          },
        },
        workspaces: {
          include: {
            workspace: true,
            role: true,
          },
        },
        emailVerifications: true,
      },
    });
  }
  async findUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
      select:{
        id:true,
        name:true, 
        email:true,
        role: true, 
        emailVerifications: true, 
        password: true,
        deletedAt:true,
        emailVerified:true,
        status:true,
        failedLoginAttempts:true
       }
    });
  }


  async createEmailVerification(data: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }) {
    return prisma.emailVerification.create({ data });
  }
  async findEmailVerificationByTokenHash(tokenHash: string) {
    return prisma.emailVerification.findUnique({
      where: { tokenHash },
      include: { user: true },
    });
  }

  async verifyUserEmail(userId: string) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        emailVerified: true,
        emailVerifiedAt: new Date(),
        status: "ACTIVE",
      },
    });
  }

  async markVerificationUsed(verificationId: string) {
    return prisma.emailVerification.update({
      where: { id: verificationId },
      data: { verifiedAt: new Date() },
    });
  }
  async updateUser(userId: string, data: any) {
    return prisma.user.update({
      where: { id: userId },
      data,
    });
  }

  async createSession(data: {
    userId: string;
    deviceName?: string;
    browser?: string;
    os?: string;
    ipAddress?: string;
    userAgent?: string;
    expiresAt: Date;
  }) {
    return prisma.session.create({
      data,
    });
  }
  async createRefreshToken(data: {
    tokenHash: string;
    userId: string;
    expiresAt: Date;
  }) {
    return prisma.refreshToken.create({ data });
  }
  // lets make Session creatin,RefreshToken creation and Attach RefreshToken Transactional
  async createSessionWithRefreshToken(params: {
    sessionData: {
      userId: string;
      deviceName?: string;
      browser?: string;
      os?: string;
      ipAddress?: string;
      userAgent?: string;
      expiresAt: Date;
    };
    refreshTokenData: {
      tokenHash: string;
      userId: string;
      expiresAt: Date;
    };
  }) {
    return prisma.$transaction(async (tx) => {
      const session = await tx.session.create({
        data: params.sessionData,
      });

      const refreshToken = await tx.refreshToken.create({
        data: params.refreshTokenData,
      });

      const updatedSession = await tx.session.update({
        where: { id: session.id },
        data: { refreshTokenId: refreshToken.id },
      });

      return { session: updatedSession, refreshToken };
    });
  }

  async refreshSessionToken(params: {
    oldRefreshTokenId: string;
    newRefreshTokenData: { tokenHash: string; userId: string; expiresAt: Date };
  }) {
    return prisma.$transaction(async (tx) => {
      const newRefreshToken = await tx.refreshToken.create({
        data: params.newRefreshTokenData,
      });

      await tx.refreshToken.update({
        where: { id: params.oldRefreshTokenId },
        data: {
          revokedAt: new Date(),
          replacedByToken: newRefreshToken.id,
        },
      });

      const session = await tx.session.findFirst({
        where: {
          refreshTokenId: params.oldRefreshTokenId,
          isActive: true,
          revokedAt: null,
        },
      });

      if (session) {
        await tx.session.update({
          where: { id: session.id },
          data: {
            refreshTokenId: newRefreshToken.id,
            lastActivityAt: new Date(),
          },
        });
      }

      return newRefreshToken;
    });
  }

  async attachRefreshTokenToSession(sessionId: string, refreshTokenId: string) {
    return prisma.session.update({
      where: { id: sessionId },
      data: { refreshTokenId },
    });
  }
  async findRefreshToken(tokenHash: string) {
    return prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });
  }
  async revokeRefreshToken(refreshTokenId: string, replacedByToken: string) {
    return prisma.refreshToken.update({
      where: { id: refreshTokenId },
      data: {
        revokedAt: new Date(),
        replacedByToken,
      },
    });
  }
  async updateSessionRefreshToken(sessionId: string, refreshTokenId: string) {
    return prisma.session.update({
      where: { id: sessionId },
      data: {
        refreshTokenId,
        lastActivityAt: new Date(),
      },
    });
  }
  async findSessionByRefreshTokenId(refreshTokenId: string) {
    return prisma.session.findFirst({
      where: {
        refreshTokenId,
        isActive: true,
        revokedAt: null,
      },
    });
  }
  async deactivateSession(sessionId: string) {
    return prisma.session.update({
      where: { id: sessionId },
      data: {
        isActive: false,
        revokedAt: new Date(),
      },
    });
  }
  async getUserSessions(userId: string) {
    return prisma.session.findMany({
      where: {
        userId,
        isActive: true,
        revokedAt: null,
      },

      orderBy: {
        lastActivityAt: "desc",
      },
    });
  }
  async revokeSession(sessionId: string, userId: string) {
    return prisma.session.updateMany({
      where: { id: sessionId, userId },
      data: { isActive: false, revokedAt: new Date() },
    });
  }
  async revokeAllSessions(userId: string) {
    return prisma.session.updateMany({
      where: { userId },
      data: {
        isActive: false,
        revokedAt: new Date(),
      },
    });
  }
  async createPasswordReset(data: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }) {
    return prisma.passwordReset.create({ data });
  }
  async findPasswordResetByTokenHash(tokenHash: string) {
    return prisma.passwordReset.findUnique({
      where: { tokenHash },
      include: { user: true },
    });
  }
  async markPasswordResetUsed(id: string) {
    return prisma.passwordReset.update({
      where: { id },
      data: { usedAt: new Date() },
    });
  }
  async updatePassword(userId: string, password: string) {
    return prisma.user.update({
      where: { id: userId },
      data: { password },
    });
  }
}

export const authRepository = new AuthRepository();
