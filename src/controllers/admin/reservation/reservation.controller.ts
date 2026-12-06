import type { Request, Response, NextFunction } from "express";
import { prisma } from "../../../utils/prisma.js";
import { customError } from "../../../utils/customError.js";
import { getPagination } from "../../../utils/pagination.js";

const getAllReservations = async (
  request: Request,
  response: Response,
  next: NextFunction,
) => {
  try {
    const { page, limit, skip, take } = getPagination({
      page: request.query.page,
      limit: request.query.limit,
    });

    const allowedStatuses = [
      "PENDING",
      "AWAITING_PAYMENT",
      "REJECTED",
      "PAID",
      "EXPIRED",
      "CANCELLED",
    ];

    const status = request.query.status;

    if (
      status !== undefined &&
      (typeof status !== "string" || !allowedStatuses.includes(status))
    ) {
      return next(customError("Invalid reservation status", 400));
    }

    const where = {
      ...(status && {
        status: status as
          | "PENDING"
          | "AWAITING_PAYMENT"
          | "REJECTED"
          | "PAID"
          | "EXPIRED"
          | "CANCELLED",
      }),
    };

    const [reservations, total] = await Promise.all([
      prisma.courseReservation.findMany({
        where,
        skip,
        take,
        orderBy: {
          createdAt: "desc",
        },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },

          course: {
            select: {
              id: true,
              title: true,
              slug: true,
              image: true,
              price: true,
            },
          },
        },
      }),

      prisma.courseReservation.count({ where }),
    ]);

    return response.status(200).json({
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      reservations,
    });
  } catch (error) {
    return next(error);
  }
};
export { getAllReservations };
