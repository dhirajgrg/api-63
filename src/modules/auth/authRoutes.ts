import { Router } from "express";
import AuthController from "./authController";
import bodyValidator from "../../middlewares/bodyValidationMiddleware";
import createUserSchema from "./authSchema";
import authMiddleware from "../../middlewares/authMiddleware";
import uploader from "../../middlewares/uploadMiddleware";

const authRouter = Router();
const authController = new AuthController();

authRouter.post(
  "/register",
  uploader("users").single("image"),
  bodyValidator(createUserSchema),
  authController.register,
);
authRouter.post("/login", authController.login);
authRouter.post("/logout", authController.logout);
authRouter.post("/forget-password", authController.forgetPassword);
authRouter.post(
  "/reset-password",
  authMiddleware(["admin"]),
  authController.resetPassword,
);
authRouter.get("/me", authMiddleware(["admin"]), authController.me);

export default authRouter;
