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

const getReservationById = async (
  request: Request,
  response: Response,
  next: NextFunction,
) => {
  try {
    const reservationId = request.params.reservationId;

    if (typeof reservationId !== "string") {
      return next(customError("Invalid reservation ID", 400));
    }

    const reservation = await prisma.courseReservation.findUnique({
      where: {
        id: reservationId,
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
                address: true,
                birthDate: true,
              },
            },
          },
        },
        course: {
          select: {
            id: true,
            title: true,
            slug: true,
            description: true,
            image: true,
            price: true,
          },
        },
        reviewedBy: {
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
      },
    });

    if (!reservation) {
      return next(customError("Reservation not found", 404));
    }

    return response.status(200).json({
      reservation,
    });
  } catch (error) {
    return next(error);
  }
};

const approveReservation = async (
  request: Request,
  response: Response,
  next: NextFunction,
) => {
  try {
    const adminId = request.user?.userId;

    if (!adminId) {
      return next(customError("Please login first", 401));
    }

    const reservationId = request.params.reservationId;

    if (typeof reservationId !== "string") {
      return next(customError("Invalid reservation ID", 400));
    }

    const reservation = await prisma.courseReservation.findUnique({
      where: {
        id: reservationId,
      },
    });

    if (!reservation) {
      return next(customError("Reservation not found", 404));
    }

    if (reservation.status !== "PENDING") {
      return next(
        customError("Only pending reservations can be approved", 400),
      );
    }

    const now = new Date();

    const paymentDeadline = new Date(
      now.getTime() + 48 * 60 * 60 * 1000,
    );

    const updatedReservation = await prisma.courseReservation.update({
      where: {
        id: reservationId,
      },
      data: {
        status: "AWAITING_PAYMENT",
        reviewedAt: now,
        reviewedById: adminId,
        paymentDeadline,
      },
    });

    return response.status(200).json({
      message: "Reservation approved successfully",
      reservation: updatedReservation,
    });
  } catch (error) {
    return next(error);
  }
};

const rejectReservation = async (
  request: Request,
  response: Response,
  next: NextFunction,
) => {
  try {
    const adminId = request.user?.userId;

    if (!adminId) {
      return next(customError("Please login first", 401));
    }

    const reservationId = request.params.reservationId;

    if (typeof reservationId !== "string") {
      return next(customError("Invalid reservation ID", 400));
    }

    const { rejectionReason } = request.body;

    if (
      typeof rejectionReason !== "string" ||
      !rejectionReason.trim()
    ) {
      return next(
        customError("Rejection reason is required", 400),
      );
    }

    const reservation = await prisma.courseReservation.findUnique({
      where: {
        id: reservationId,
      },
    });

    if (!reservation) {
      return next(customError("Reservation not found", 404));
    }

    if (reservation.status !== "PENDING") {
      return next(
        customError("Only pending reservations can be rejected", 400),
      );
    }

    const updatedReservation = await prisma.courseReservation.update({
      where: {
        id: reservationId,
      },
      data: {
        status: "REJECTED",
        rejectionReason: rejectionReason.trim(),
        reviewedAt: new Date(),
        reviewedById: adminId,
      },
    });

    return response.status(200).json({
      message: "Reservation rejected successfully",
      reservation: updatedReservation,
    });
  } catch (error) {
    return next(error);
  }
};

export {
  getAllReservations,
  getReservationById,
  approveReservation,
  rejectReservation,
};