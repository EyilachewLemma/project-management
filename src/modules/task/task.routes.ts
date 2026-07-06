import { Router } from "express";
import { taskController } from "./task.controller";
import { authenticate } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validation.middleware";
import { createTaskSchema, updateTaskSchema } from "./task.validation";
import { catchAsync } from "../../utils/catchAsync";

const router = Router();

router.use(authenticate);
router.get("/", catchAsync(taskController.getAllTasks.bind(taskController)));
router.post("/", validate(createTaskSchema), catchAsync(taskController.createTask.bind(taskController)));
router.get("/:id", catchAsync(taskController.getTaskById.bind(taskController)));
router.get("/project/:projectId", catchAsync(taskController.getTasksByProject.bind(taskController)));
router.put("/:id", validate(updateTaskSchema), catchAsync(taskController.updateTask.bind(taskController)));
router.delete("/:id", catchAsync(taskController.deleteTask.bind(taskController)));

export default router;
