
import type { Request, Response, NextFunction } from "express";
import { unlink } from "node:fs/promises";
import { prisma } from "../../utils/prisma.js";
import { customError } from "../../utils/customError.js";
import { generateUniqueSlug } from "../../utils/slug.js";
import { uploadCourseImageService } from "../../services/images/upload-course-image.service.js";

const createCourse = async (
  request: Request,
  response: Response,
  next: NextFunction,
) => {
  let filePath: string | undefined;

  try {
    const userId = request.user?.userId;

    if (!userId) {
      return next(customError("Please login first", 401));
    }

    const isAdmin = request.user?.roles?.includes("ADMIN");

    const { title, description, price, teacherId } = request.body;

    const categoryIds: string[] = request.body.categoryIds
      ? JSON.parse(request.body.categoryIds)
      : [];

    let courseTeacherId = userId;

    if (isAdmin) {
      if (typeof teacherId !== "string") {
        return next(customError("Please select a teacher", 400));
      }

      const teacher = await prisma.user.findFirst({
        where: {
          id: teacherId,
          userRoles: {
            some: {
              role: "TEACHER",
            },
          },
        },
      });

      if (!teacher) {
        return next(customError("Selected user is not a teacher", 400));
      }

      courseTeacherId = teacherId;
    } else if (teacherId !== undefined) {
      return next(
        customError("Teachers cannot assign courses to other teachers", 403),
      );
    }

    let imageUrl: string | null = null;

    if (request.file) {
      const uploadedImage = await uploadCourseImageService(request.file);

      imageUrl = uploadedImage.imageUrl;
      filePath = uploadedImage.filePath;
    }

    const slug = await generateUniqueSlug(title);

    const course = await prisma.course.create({
      data: {
        title,
        slug,
        description,
        price: String(price),
        image: imageUrl,
        teacherId: courseTeacherId,
        ...(categoryIds.length
          ? {
              categories: {
                connect: categoryIds.map((id) => ({ id })),
              },
            }
          : {}),
      },
      include: {
        categories: true,
      },
    });

    return response.status(201).json({
      message: "Course created successfully",
      course,
    });
  } catch (error) {
    if (filePath) {
      await unlink(filePath).catch(() => {});
    }

    next(error);
  }
};

export { createCourse };
