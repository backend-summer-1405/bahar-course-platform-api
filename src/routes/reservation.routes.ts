import { Router } from "express";
import { checkAuthentication } from "../middleware/checkAuthentication.middleware.js";
import {
  cancelMyReservation,
  createReservation,
  getMyReservationById,
  getMyReservations,
} from "../controllers/reservations/reservation.controller.js";

const reservationRouter = Router();

reservationRouter.post(
  "/courses/:courseId",
  checkAuthentication,
  createReservation,
);

reservationRouter.get(
  "/me",
  checkAuthentication,
  getMyReservations,
);
reservationRouter.get(
  "/me/:reservationId",
  checkAuthentication,
  getMyReservationById,
);
reservationRouter.patch(
  "/me/:reservationId/cancel",
  checkAuthentication,
  cancelMyReservation,
);
export { reservationRouter };