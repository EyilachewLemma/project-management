import { Router } from "express";
import { rbacController } from "./rbac.controller";
import { authenticate } from "../../middlewares/auth.middleware";
import { roleSchema } from "./rbac.validation";
import { catchAsync } from "../../utils/catchAsync";
import { validate } from "../../middlewares/validation.middleware";

const router = Router();

router.post("/roles",authenticate,validate(roleSchema),catchAsync(rbacController.createRole.bind(rbacController)));
router.get("/roles",catchAsync(rbacController.getRoles.bind(rbacController)));
router.get("/roles/:roleId",authenticate, catchAsync(rbacController.getRolePermissions.bind(rbacController)));
router.get("/permissions",authenticate, catchAsync(rbacController.getPermissions.bind(rbacController)));

export default router;