
import type { Request, Response, NextFunction } from "express";
import { prisma } from "../../../utils/prisma.js";
import { customError } from "../../../utils/customError.js";

const deleteNewsComment = async (
  request: Request,
  response: Response,
  next: NextFunction,
) => {
  try {
    const commentId = request.params.commentId;

    if (typeof commentId !== "string") {
      return next(customError("Invalid comment ID", 400));
    }

    const comment = await prisma.newsComment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      return next(customError("Comment not found", 404));
    }

    await prisma.newsComment.delete({
      where: { id: commentId },
    });

    return response.status(200).json({
      message: "News comment deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
};

export { deleteNewsComment };
