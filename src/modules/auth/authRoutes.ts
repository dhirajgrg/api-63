import { Router } from "express";
import AuthController from "./authController";
import bodyValidator from "../../middlewares/bodyValidationMiddleware";
import {registerSchema, 
  loginSchema,
  forgetPasswordSchema,
  resetPasswordSchema,
} from "./authSchema";
import authMiddleware from "../../middlewares/authMiddleware";
import uploader from "../../middlewares/uploadMiddleware";

const authRouter = Router();
const authController = new AuthController();

authRouter.post(
  "/register",
  uploader("users").single("image"),
  bodyValidator(registerSchema),
  authController.register,
);
authRouter.post("/login",bodyValidator(loginSchema), authController.login);
authRouter.post("/refresh-session", authController.refreshSession);
authRouter.post("/logout", authController.logout);
authRouter.post(
  "/forget-password",
  bodyValidator(forgetPasswordSchema),
  authController.forgetPassword,
);
authRouter.post(
  "/reset-password",
  bodyValidator(resetPasswordSchema),
  authController.resetPassword,
);
authRouter.get("/me", authMiddleware(["admin"]), authController.me);

export default authRouter;
