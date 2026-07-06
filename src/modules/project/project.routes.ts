import { Router } from "express";
import { validate } from "../../middlewares/validation.middleware";
import { projectController } from "./project.controller";
import { catchAsync } from "../../utils/catchAsync";
import { authenticate } from "../../middlewares/auth.middleware";
import { projectSchema } from "./project.validation";

const router = Router();

router.use(authenticate);

router.get("/", catchAsync(projectController.getProjects));
router.post("/", validate(projectSchema), catchAsync(projectController.createProject));
router.put("/:id", validate(projectSchema.partial()), catchAsync(projectController.updateProject));

router.post("/:id/members", catchAsync(projectController.addMember.bind(projectController)));
router.delete("/:id/members/:userId", catchAsync(projectController.removeMember.bind(projectController)));
router.get("/:id/members", catchAsync(projectController.getMembers.bind(projectController)));

export default router;