import type { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError";
import { auditService } from "../modules/audit/audit.service";
import {AUDIT_ACTIONS,RESOURCE_TYPES} from "../modules/audit/audit.constants";
export const requirePermission = (...permissions: { id: string; name: string }[]) =>
  async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new ApiError(401, "Unauthorized");
    }

    const userPermissions = req.user.permissions?.map((permission) => permission.name) ?? [];
    const hasPermission = permissions.some((permission) => userPermissions.includes(permission.name));

    if (!hasPermission) {
        // Create audit log for permission denied
      await auditService.log({
        userId: req.user.id,
        action: AUDIT_ACTIONS.PERMISSION_DENIED,
        resourceType: RESOURCE_TYPES.USER,
        resourceId: req.user.id,
        success: false,
        userAgent: req.headers["user-agent"] as string,
        ipAddress: req.ip ?? null,
        metadata: {
          permissions,
          route: req.originalUrl,
        },
      });
      throw new ApiError(403, "Forbidden");
    }

    next();
  };
