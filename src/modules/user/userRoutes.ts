import { Router } from "express";
import UserController from "./userController";
import authMiddleware from "../../middlewares/authMiddleware";

const userRouter = Router();
const userController = new UserController();

userRouter.get("/",authMiddleware(['admin']), userController.getAllUsers);
userRouter.get("/:id",authMiddleware(['admin']), userController.getUser);
userRouter.put("/:id",authMiddleware(['admin', 'user']), userController.updateUser);
userRouter.delete("/:id",authMiddleware(['admin']), userController.deleteUser);

export default userRouter;