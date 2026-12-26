
import type { Request, Response, NextFunction } from "express";
import { prisma } from "../../utils/prisma.js";
import { customError } from "../../utils/customError.js";
import { getPagination } from "../../utils/pagination.js";

// Add course to favorites
const addCourseToFavorites = async (
  request: Request,
  response: Response,
  next: NextFunction,
) => {
  try {
    const userId = request.user?.userId;

    if (!userId) {
      return next(customError("Please login first", 401));
    }

    const courseId = request.params.courseId;

    if (typeof courseId !== "string") {
      return next(customError("Invalid course ID", 400));
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: {
        id: true,
        isActive: true,
      },
    });

    if (!course) {
      return next(customError("Course not found", 404));
    }

    if (!course.isActive) {
      return next(customError("This course is not active", 400));
    }

    const existingFavorite = await prisma.courseFavorite.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    if (existingFavorite) {
      return next(
        customError("This course is already in your favorites", 409),
      );
    }

    const favorite = await prisma.courseFavorite.create({
      data: {
        userId,
        courseId,
      },
    });

    return response.status(201).json({
      message: "Course added to favorites successfully",
      favorite,
    });
  } catch (error) {
    return next(error);
  }
};

// Remove course from favorites
const removeCourseFromFavorites = async (
  request: Request,
  response: Response,
  next: NextFunction,
) => {
  try {
    const userId = request.user?.userId;

    if (!userId) {
      return next(customError("Please login first", 401));
    }

    const courseId = request.params.courseId;

    if (typeof courseId !== "string") {
      return next(customError("Invalid course ID", 400));
    }

    const favorite = await prisma.courseFavorite.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    if (!favorite) {
      return next(customError("Favorite not found", 404));
    }

    await prisma.courseFavorite.delete({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    return response.status(200).json({
      message: "Course removed from favorites successfully",
    });
  } catch (error) {
    return next(error);
  }
};

// Get my favorite courses
const getMyFavoriteCourses = async (
  request: Request,
  response: Response,
  next: NextFunction,
) => {
  try {
    const userId = request.user?.userId;

    if (!userId) {
      return next(customError("Please login first", 401));
    }

    const { page, limit, skip, take } = getPagination({
      page: request.query.page,
      limit: request.query.limit,
    });

    const where = { userId };

    const [favorites, total] = await Promise.all([
      prisma.courseFavorite.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: {
          course: {
            select: {
              id: true,
              title: true,
              slug: true,
              description: true,
              price: true,
              image: true,
              isActive: true,
            },
          },
        },
      }),
      prisma.courseFavorite.count({ where }),
    ]);

    return response.status(200).json({
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      favorites,
    });
  } catch (error) {
    return next(error);
  }
};

// Add news to favorites
const addNewsToFavorites = async (
  request: Request,
  response: Response,
  next: NextFunction,
) => {
  try {
    const userId = request.user?.userId;

    if (!userId) {
      return next(customError("Please login first", 401));
    }

    const newsId = request.params.newsId;

    if (typeof newsId !== "string") {
      return next(customError("Invalid news ID", 400));
    }

    const news = await prisma.news.findUnique({
      where: { id: newsId },
      select: {
        id: true,
      },
    });

    if (!news) {
      return next(customError("News not found", 404));
    }

    const existingFavorite = await prisma.newsFavorite.findUnique({
      where: {
        userId_newsId: {
          userId,
          newsId,
        },
      },
    });

    if (existingFavorite) {
      return next(
        customError("This news is already in your favorites", 409),
      );
    }

    const favorite = await prisma.newsFavorite.create({
      data: {
        userId,
        newsId,
      },
    });

    return response.status(201).json({
      message: "News added to favorites successfully",
      favorite,
    });
  } catch (error) {
    return next(error);
  }
};

// Remove news from favorites
const removeNewsFromFavorites = async (
  request: Request,
  response: Response,
  next: NextFunction,
) => {
  try {
    const userId = request.user?.userId;

    if (!userId) {
      return next(customError("Please login first", 401));
    }

    const newsId = request.params.newsId;

    if (typeof newsId !== "string") {
      return next(customError("Invalid news ID", 400));
    }

    const favorite = await prisma.newsFavorite.findUnique({
      where: {
        userId_newsId: {
          userId,
          newsId,
        },
      },
    });

    if (!favorite) {
      return next(customError("Favorite not found", 404));
    }

    await prisma.newsFavorite.delete({
      where: {
        userId_newsId: {
          userId,
          newsId,
        },
      },
    });

    return response.status(200).json({
      message: "News removed from favorites successfully",
    });
  } catch (error) {
    return next(error);
  }
};

// Get my favorite news
const getMyFavoriteNews = async (
  request: Request,
  response: Response,
  next: NextFunction,
) => {
  try {
    const userId = request.user?.userId;

    if (!userId) {
      return next(customError("Please login first", 401));
    }

    const { page, limit, skip, take } = getPagination({
      page: request.query.page,
      limit: request.query.limit,
    });

    const where = { userId };

    const [favorites, total] = await Promise.all([
      prisma.newsFavorite.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: {
          news: true,
        },
      }),
      prisma.newsFavorite.count({ where }),
    ]);

    return response.status(200).json({
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      favorites,
    });
  } catch (error) {
    return next(error);
  }
};

export {
  addCourseToFavorites,
  removeCourseFromFavorites,
  getMyFavoriteCourses,
  addNewsToFavorites,
  removeNewsFromFavorites,
  getMyFavoriteNews,
};
