
import { Router } from "express";
import { checkAuthentication } from "../../middleware/checkAuthentication.middleware.js";
import { checkAuthorization } from "../../middleware/checkAuthorization.middleware.js";
import { approveReservation, getAllReservations, getReservationById, rejectReservation } from "../../controllers/admin/reservation/reservation.controller.js";

const adminReservationRouter = Router();

adminReservationRouter.get(
  "/",
  checkAuthentication,
  checkAuthorization("ADMIN"),
  getAllReservations,
);
adminReservationRouter.get(
  "/:reservationId",
  checkAuthentication,
  checkAuthorization("ADMIN"),
  getReservationById,
);
adminReservationRouter.patch(
  "/:reservationId/approve",
  checkAuthentication,
  checkAuthorization("ADMIN"),
  approveReservation,
);
adminReservationRouter.patch(
  "/:reservationId/reject",
  checkAuthentication,
  checkAuthorization("ADMIN"),
  rejectReservation,
);
export { adminReservationRouter };
