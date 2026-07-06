import { Router } from "express";
import { commentController } from "./comment.controller";
import { authenticate } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validation.middleware";
import { createCommentSchema, updateCommentSchema } from "./comment.validation";
import { catchAsync } from "../../utils/catchAsync";

const router = Router();

router.use(authenticate);

router.post("/", validate(createCommentSchema), catchAsync(commentController.createComment.bind(commentController)));
router.get("/:id", catchAsync(commentController.getCommentById.bind(commentController)));
router.get("/task/:taskId", catchAsync(commentController.getCommentsByTask.bind(commentController)));
router.put("/:id", validate(updateCommentSchema), catchAsync(commentController.updateComment.bind(commentController)));
router.delete("/:id", catchAsync(commentController.deleteComment.bind(commentController)));

export default router;
