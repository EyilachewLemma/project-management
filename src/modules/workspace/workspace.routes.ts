import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { catchAsync } from "../../utils/catchAsync";
import { workspaceController } from "./workspace.controller";
import { validate } from "../../middlewares/validation.middleware";
import { inviteUserSchema } from "./workspace.validation";

const router = Router();

router.use(authenticate);

router.post("/", catchAsync(workspaceController.createWorkspace.bind(workspaceController)));
router.get("/", catchAsync(workspaceController.getAllWorkspaces.bind(workspaceController)));

router.post("/:id/invitations", validate(inviteUserSchema), catchAsync(workspaceController.inviteUser.bind(workspaceController)));
router.post("/invitations/:token/accept", catchAsync(workspaceController.acceptInvitation.bind(workspaceController)));
router.post("/invitations/:token/decline", catchAsync(workspaceController.declineInvitation.bind(workspaceController)));
router.get("/:id/invitations", catchAsync(workspaceController.getInvitations.bind(workspaceController)));
router.get("/:id/members", catchAsync(workspaceController.getMembers.bind(workspaceController)));

export default router;