import type { Request, Response, NextFunction } from "express";
import { prisma } from "../../../utils/prisma.js";
import { getPagination } from "../../../utils/pagination.js";

const getNewsComments = async (
  request: Request,
  response: Response,
  next: NextFunction,
) => {
  try {
    const { page, limit, skip, take } = getPagination({
      page: request.query.page,
      limit: request.query.limit,
    });

    const [comments, total] = await Promise.all([
      prisma.newsComment.findMany({
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            include: {
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
          news: {
            select: {
              id: true,
              title: true,
            },
          },
          reactions: true,
        },
      }),

      prisma.newsComment.count(),
    ]);

    const formattedComments = comments.map((comment) => {
      const likesCount = comment.reactions.filter(
        (reaction) => reaction.type === "LIKE",
      ).length;

      const dislikesCount = comment.reactions.filter(
        (reaction) => reaction.type === "DISLIKE",
      ).length;

      const { reactions, user, ...commentData } = comment;

      return {
        ...commentData,
        author: {
          firstName: user.profile?.firstName ?? null,
          lastName: user.profile?.lastName ?? null,
        },
        news: comment.news,
        likesCount,
        dislikesCount,
      };
    });

    return response.status(200).json({
      comments: formattedComments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return next(error);
  }
};

export { getNewsComments };