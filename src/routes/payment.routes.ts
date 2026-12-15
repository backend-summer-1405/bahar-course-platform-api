import { Router } from "express";
import { checkAuthentication } from "../middleware/checkAuthentication.middleware.js";
import { startPayment } from "../controllers/payment/payment.controller.js";

const paymentRouter = Router();

paymentRouter.post(
  "/:reservationId",
  checkAuthentication,
  startPayment
);

export default paymentRouter;