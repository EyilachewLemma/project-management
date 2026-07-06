import type { Request, Response } from "express";
import { notificationService } from "./notification.service";

export class NotificationController {
  async getNotifications(req: Request, res: Response) {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const notifications = await notificationService.getNotifications(userId);
    return res.status(200).json({
      success: true,
      data: notifications,
    });
  }

  async markAsRead(req: Request, res: Response) {
    const { id } = req.params;
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const recipient = await notificationService.markAsRead(id as string, userId);
    return res.status(200).json({
      success: true,
      message: "Notification marked as read successfully",
      data: recipient,
    });
  }

  async markAllAsRead(req: Request, res: Response) {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    await notificationService.markAllAsRead(userId);
    return res.status(200).json({
      success: true,
      message: "All notifications marked as read successfully",
    });
  }

  async getPreference(req: Request, res: Response) {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const preference = await notificationService.getPreference(userId);
    return res.status(200).json({
      success: true,
      data: preference,
    });
  }

  async updatePreference(req: Request, res: Response) {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const preference = await notificationService.updatePreference(userId, req.body);
    return res.status(200).json({
      success: true,
      message: "Notification preferences updated successfully",
      data: preference,
    });
  }
}

export const notificationController = new NotificationController();
