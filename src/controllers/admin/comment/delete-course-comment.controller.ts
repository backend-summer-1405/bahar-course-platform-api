
import type { Request, Response, NextFunction } from "express";
import { prisma } from "../../../utils/prisma.js";
import { customError } from "../../../utils/customError.js";

const deleteCourseComment = async (
  request: Request,
  response: Response,
  next: NextFunction,
) => {
  try {
    const commentId = request.params.commentId;

    if (typeof commentId !== "string") {
      return next(customError("Invalid comment ID", 400));
    }

    const comment = await prisma.courseComment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      return next(customError("Comment not found", 404));
    }

    await prisma.courseComment.delete({
      where: { id: commentId },
    });

    return response.status(200).json({
      message: "Course comment deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
};

export { deleteCourseComment };
