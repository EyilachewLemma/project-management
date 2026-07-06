import { Router } from "express";
import { notificationController } from "./notification.controller";
import { authenticate } from "../../middlewares/auth.middleware";
import { catchAsync } from "../../utils/catchAsync";

const router = Router();

router.use(authenticate);

router.get("/", catchAsync(notificationController.getNotifications.bind(notificationController)));
router.put("/:id/read", catchAsync(notificationController.markAsRead.bind(notificationController)));
router.put("/read-all", catchAsync(notificationController.markAllAsRead.bind(notificationController)));
router.get("/preference", catchAsync(notificationController.getPreference.bind(notificationController)));
router.put("/preference", catchAsync(notificationController.updatePreference.bind(notificationController)));

export default router;
