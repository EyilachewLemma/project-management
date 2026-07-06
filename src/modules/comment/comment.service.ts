import { commentRepository } from "./comment.repository";
import { prisma } from "../../config/prisma";
import { ApiError } from "../../utils/ApiError";
import type { CreateCommentDto, UpdateCommentDto } from "./comment.validation";

export class CommentService {
  async createComment(authorId: string, dto: CreateCommentDto) {
    // 1. Verify task exists
    const task = await prisma.task.findUnique({
      where: { id: dto.taskId },
    });
    if (!task) {
      throw new ApiError(404, "Task not found");
    }

    // 2. Verify parent comment exists if provided
    if (dto.parentCommentId) {
      const parentComment = await prisma.comment.findUnique({
        where: { id: dto.parentCommentId },
      });
      if (!parentComment) {
        throw new ApiError(404, "Parent comment not found");
      }
      if (parentComment.taskId !== dto.taskId) {
        throw new ApiError(400, "Parent comment must belong to the same task");
      }
    }

    return commentRepository.createComment(authorId, dto);
  }

  async getCommentById(id: string) {
    const comment = await commentRepository.findCommentById(id);
    if (!comment) {
      throw new ApiError(404, "Comment not found");
    }
    return comment;
  }

  async getCommentsByTask(taskId: string) {
    const task = await prisma.task.findUnique({
      where: { id: taskId },
    });
    if (!task) {
      throw new ApiError(404, "Task not found");
    }
    return commentRepository.findCommentsByTask(taskId);
  }

  async updateComment(id: string, authorId: string, dto: UpdateCommentDto) {
    const comment = await commentRepository.findCommentById(id);
    if (!comment) {
      throw new ApiError(404, "Comment not found");
    }

    // Only author can update comment
    if (comment.authorId !== authorId) {
      throw new ApiError(403, "You can only update your own comments");
    }

    return commentRepository.updateComment(id, dto.content);
  }

  async deleteComment(id: string, authorId: string) {
    const comment = await commentRepository.findCommentById(id);
    if (!comment) {
      throw new ApiError(404, "Comment not found");
    }

    // Only author can delete comment
    if (comment.authorId !== authorId) {
      throw new ApiError(403, "You can only delete your own comments");
    }

    return commentRepository.deleteComment(id, authorId);
  }
}

export const commentService = new CommentService();
