import { Router } from "express";
import { checkAuthentication } from "../middleware/checkAuthentication.middleware.js";
import {
  startPayment,
  verifyPaymentCallback,
} from "../controllers/payment/payment.controller.js";

const paymentRouter = Router();

paymentRouter.post("/:reservationId", checkAuthentication, startPayment);
paymentRouter.get("/verify", verifyPaymentCallback);
export default paymentRouter;
