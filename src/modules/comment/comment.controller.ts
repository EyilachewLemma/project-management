import type { Request, Response } from "express";
import { commentService } from "./comment.service";

export class CommentController {
  async createComment(req: Request, res: Response) {
    const authorId = req.user?.id;
    if (!authorId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const comment = await commentService.createComment(authorId, req.body);
    return res.status(201).json({
      success: true,
      message: "Comment created successfully",
      data: comment,
    });
  }

  async getCommentById(req: Request, res: Response) {
    const { id } = req.params;
    const comment = await commentService.getCommentById(id as string);
    return res.status(200).json({
      success: true,
      data: comment,
    });
  }

  async getCommentsByTask(req: Request, res: Response) {
    const { taskId } = req.params;
    const comments = await commentService.getCommentsByTask(taskId as string);
    return res.status(200).json({
      success: true,
      data: comments,
    });
  }

  async updateComment(req: Request, res: Response) {
    const { id } = req.params;
    const authorId = req.user?.id;
    if (!authorId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const comment = await commentService.updateComment(id as string, authorId, req.body);
    return res.status(200).json({
      success: true,
      message: "Comment updated successfully",
      data: comment,
    });
  }

  async deleteComment(req: Request, res: Response) {
    const { id } = req.params;
    const authorId = req.user?.id;
    if (!authorId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    await commentService.deleteComment(id as string, authorId);
    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
    });
  }
}

export const commentController = new CommentController();
