
import type { Request, Response, NextFunction } from "express";
import { customError } from "../../utils/customError.js";
import { prisma } from "../../utils/prisma.js";
import { getPaymentUrl, requestPayment, verifyPayment } from "../../services/payment/payment.service.js";


export const startPayment = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  try {
    const userId = request.user?.userId;
const reservationId = request.params.reservationId;

if (typeof reservationId !== "string") {
  return next(customError("Invalid reservation ID", 400));
}

    if (!userId) {
      return next(customError("User not authenticated", 401));
    }

    const reservation = await prisma.courseReservation.findUnique({
      where: { id: reservationId },
      include: {
        course: {
          select: {
            title: true,
          },
        },
      },
    });

    if (!reservation || reservation.userId !== userId) {
      return next(customError("Reservation not found", 404));
    }

    if (reservation.status !== "AWAITING_PAYMENT") {
      return next(
        customError("This reservation is not awaiting payment", 400)
      );
    }

    if (
      !reservation.paymentDeadline ||
      reservation.paymentDeadline <= new Date()
    ) {
      return next(customError("Payment deadline has expired", 400));
    }

    const amount = Number(reservation.amount);

    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return next(customError("Invalid payment amount", 400));
    }

    const paymentResponse = await requestPayment(
      amount,
      process.env.PAYMENT_CALLBACK_URL!,
      `Payment for course: ${reservation.course.title}`
    );

    if (paymentResponse.data.code !== 100) {
      return next(
        customError(
          paymentResponse.errors?.[0]?.message || "Payment request failed",
          400
        )
      );
    }

    await prisma.payment.create({
      data: {
        amount: reservation.amount,
        authority: paymentResponse.data.authority,
        reservationId: reservation.id,
      },
    });

    return response.status(200).json({
      message: "Payment request created successfully",
      paymentUrl: getPaymentUrl(paymentResponse.data.authority),
    });
  } catch (error) {
    next(error);
  }
};


export const verifyPaymentCallback = async (
  request: Request,
  response: Response,
  next: NextFunction
) => {
  try {
    const authority = request.query.Authority;
    const status = request.query.Status;

    if (
      typeof authority !== "string" ||
      typeof status !== "string"
    ) {
      return next(customError("Invalid payment callback", 400));
    }

    const payment = await prisma.payment.findUnique({
      where: { authority },
      include: {
        reservation: true,
      },
    });

    if (!payment) {
      return next(customError("Payment not found", 404));
    }

    // جلوگیری از پردازش مجدد پرداخت موفق
    if (payment.status === "SUCCESS") {
      return response.status(200).json({
        message: "Payment was already verified",
        refId: payment.refId,
      });
    }

    // کاربر پرداخت را لغو کرده است
    if (status !== "OK") {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "FAILED" },
      });

      return response.status(200).json({
        message: "Payment was cancelled or unsuccessful",
      });
    }

    const verification = await verifyPayment(
      Number(payment.amount),
      authority
    );

    const verificationCode = verification.data.code;

    if (verificationCode !== 100 && verificationCode !== 101) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "FAILED" },
      });

      return response.status(400).json({
        message:
          verification.errors?.[0]?.message ||
          "Payment verification failed",
        code: verificationCode,
      });
    }

    const refId = verification.data.ref_id;

    await prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: "SUCCESS",
          ...(refId !== undefined && {
            refId: String(refId),
          }),
        },
      });

      await tx.courseReservation.update({
        where: { id: payment.reservationId },
        data: {
          status: "PAID",
        },
      });
    });

    return response.status(200).json({
      message: "Payment verified successfully",
      refId,
    });
  } catch (error) {
    next(error);
  }
};
