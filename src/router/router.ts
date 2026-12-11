import { Router } from "express";
import authRouter from "../modules/auth/authRoutes";
import userRouter from "../modules/user/userRoutes";
import categoryRouter from "../modules/category/categoryRoutes";

const router = Router();

router.use("/auth", authRouter);
router.use("/users", userRouter);
router.use("/categories", categoryRouter);

export default router;