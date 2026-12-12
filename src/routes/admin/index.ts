
import { Router } from "express";
import { adminUsersRouter } from "./users.router.js";
import { adminReservationRouter } from "./reservation.router.js";
import { adminCourseRouter } from "./course.router.js";

const adminRouter = Router();

adminRouter.use("/users", adminUsersRouter);
adminRouter.use("/reservations", adminReservationRouter);
adminRouter.use("/courses", adminCourseRouter);
export { adminRouter };
