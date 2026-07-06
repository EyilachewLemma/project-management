import type { NotificationType } from "../../generated/prisma";
import { notificationRepository } from "./notification.repository";
import { ApiError } from "../../utils/ApiError";

export class NotificationService {
  async notify(data: {
    recipients: string[];
    title: string;
    message: string;
    type: NotificationType;
    actorId?: string;
    metadata?: any;
    workspaceId?: string;
  }) {
    const notificationData: {
      title: string;
      message: string;
      type: NotificationType;
      actorId?: string;
      metadata?: any;
      workspaceId?: string;
    } = {
      title: data.title,
      message: data.message,
      type: data.type,
    };

    if (data.actorId !== undefined) {
      notificationData.actorId = data.actorId;
    }

    if (data.metadata !== undefined) {
      notificationData.metadata = data.metadata;
    }

    if (data.workspaceId !== undefined) {
      notificationData.workspaceId = data.workspaceId;
    }

    const notification = await notificationRepository.createNotification(notificationData);

    await Promise.all(
      data.recipients.map((userId) =>
        notificationRepository.createRecipient({
          notificationId: notification.id,
          userId,
        })
      )
    );

    return notification;
  }

  async getNotifications(userId: string) {
    return notificationRepository.findNotificationsByUser(userId);
  }

  async markAsRead(id: string, userId: string) {
    // Verify recipient record exists and belongs to the user
    const notifications = await notificationRepository.findNotificationsByUser(userId);
    const recipient = notifications.find((n) => n.id === id);
    if (!recipient) {
      throw new ApiError(404, "Notification not found");
    }
    return notificationRepository.markAsRead(id);
  }

  async markAllAsRead(userId: string) {
    return notificationRepository.markAllAsRead(userId);
  }

  async getPreference(userId: string) {
    let preference = await notificationRepository.findPreferenceByUser(userId);
    if (!preference) {
      preference = await notificationRepository.createPreference(userId);
    }
    return preference;
  }

  async updatePreference(userId: string, data: any) {
    // Ensure preference exists
    await this.getPreference(userId);

    // Filter out undefined/null properties to satisfy exactOptionalPropertyTypes
    const updateData: any = {};
    const keys = [
      "emailEnabled",
      "pushEnabled",
      "taskAssigned",
      "taskCompleted",
      "taskDueSoon",
      "commentMention",
      "workspaceInvitation",
      "roleChanged",
    ];
    for (const key of keys) {
      if (data[key] !== undefined) {
        updateData[key] = data[key];
      }
    }

    return notificationRepository.updatePreference(userId, updateData);
  }
}

export const notificationService = new NotificationService();