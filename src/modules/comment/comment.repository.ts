import { prisma } from "../../config/prisma";
import type { CreateCommentDto } from "./comment.validation";

export class CommentRepository {
  async createComment(authorId: string, dto: CreateCommentDto) {
    return prisma.comment.create({
      data: {
        taskId: dto.taskId,
        authorId,
        parentCommentId: dto.parentCommentId || null,
        content: dto.content as any,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        replies: {
          include: {
            author: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
          },
        },
      },
    });
  }

  async findCommentById(id: string) {
    return prisma.comment.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        task: {
          select: {
            id: true,
            projectId: true,
          },
        },
      },
    });
  }

  async findCommentsByTask(taskId: string) {
    return prisma.comment.findMany({
      where: { taskId, parentCommentId: null, deletedAt: null },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        replies: {
          where: { deletedAt: null },
          include: {
            author: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
          },
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: { createdAt: "asc" },
    });
  }

  async updateComment(id: string, content: any) {
    return prisma.comment.update({
      where: { id },
      data: {
        content,
        isEdited: true,
        editedAt: new Date(),
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
    });
  }

  async deleteComment(id: string, deletedById?: string) {
    // Soft delete
    return prisma.comment.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        deletedById: deletedById || null,
      },
    });
  }
}

export const commentRepository = new CommentRepository();
