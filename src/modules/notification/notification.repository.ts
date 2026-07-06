import { prisma } from "../../config/prisma";
import type { NotificationType } from "../../generated/prisma";

export class NotificationRepository {
  async createNotification(data: {
    title: string;
    message: string;
    type: NotificationType;
    actorId?: string;
    metadata?: any;
    workspaceId?: string;
  }) {
    return prisma.notification.create({
      data: {
        title: data.title,
        message: data.message,
        type: data.type,
        actorId: data.actorId || null,
        metadata: data.metadata || null,
        workspaceId: data.workspaceId || null,
      },
    });
  }

  async createRecipient(data: { notificationId: string; userId: string }) {
    return prisma.notificationRecipient.create({
      data,
    });
  }

  async findNotificationsByUser(userId: string) {
    return prisma.notificationRecipient.findMany({
      where: { userId },
      include: {
        notification: {
          include: {
            actor: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async markAsRead(id: string) {
    return prisma.notificationRecipient.update({
      where: { id },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
  }

  async markAllAsRead(userId: string) {
    return prisma.notificationRecipient.updateMany({
      where: { userId, isRead: false },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
  }

  async findPreferenceByUser(userId: string) {
    return prisma.notificationPreference.findUnique({
      where: { userId },
    });
  }

  async createPreference(userId: string) {
    return prisma.notificationPreference.create({
      data: {
        userId,
      },
    });
  }

  async updatePreference(userId: string, data: any) {
    return prisma.notificationPreference.update({
      where: { userId },
      data,
    });
  }
}

export const notificationRepository = new NotificationRepository();