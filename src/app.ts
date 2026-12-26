import express from "express";
import { authRouter } from "./routes/auth.route.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import { profileRouter } from "./routes/profile.router.js";
import path from "node:path";
import { courseRouter } from "./routes/course.routes.js";
import { newsRouter } from "./routes/news.routes.js";
import { teachersRouter } from "./routes/teachers.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import { reservationRouter } from "./routes/reservation.routes.js";
import { favoriteRouter } from "./routes/favorite.routes.js";
import { adminRouter } from "./routes/admin/index.js";
import paymentRouter from "./routes/payment.routes.js";

const app = express();

app.use(express.json());

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use("/api/auth", authRouter);
app.use("/api/profile", profileRouter);
app.use("/api/admin", adminRouter);
app.use("/api/courses", courseRouter);
app.use("/api/news", newsRouter);
app.use("/api/teachers", teachersRouter);
app.use("/api/categories", categoryRoutes);
app.use("/api/reservations", reservationRouter);
app.use("/api/favorites", favoriteRouter);
app.use("/api/payments", paymentRouter);
app.use(errorMiddleware);
export { app };
