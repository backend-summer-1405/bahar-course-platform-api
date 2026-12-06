
import { Router } from "express";
import { checkAuthentication } from "../../middleware/checkAuthentication.middleware.js";
import { checkAuthorization } from "../../middleware/checkAuthorization.middleware.js";
import { getAllReservations } from "../../controllers/admin/reservation/reservation.controller.js";

const adminReservationRouter = Router();

adminReservationRouter.get(
  "/",
  checkAuthentication,
  checkAuthorization("ADMIN"),
  getAllReservations,
);

export { adminReservationRouter };
