import { type Request, type Response, type NextFunction } from "express";
import User from "../../models/userModels";

class UserController {
  async getUser(req: Request, res: Response, next: NextFunction) {
    try {
      // Implement your logic to get the user information here
      const { id } = req.params;
      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({
          data: null,
          message: "User not found",
          meta: null,
        });
      }
      res.status(200).json({
        data: user,
        message: "User information retrieved successfully",
        meta: null,
      });
    } catch (error) {
      next(error);
    }
  }
  async updateUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.body;
      const { id } = req.params;
      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({
          data: null,
          message: "User not found",
          meta: null,
        });
      }
      user.email = email ?? user.email;
      await user.save();
      // Implement your logic to update the user information here
      res.status(200).json({
        data: user,
        message: "User information updated successfully",
        meta: null,
      });
    } catch (error) {
      next(error);
    }
  }
  async deleteUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const user = await User.findByIdAndDelete(id);
      if (!user) {
        return res.status(404).json({
          data: null,
          message: "User not found",
          meta: null,
        });
      }

      res.status(200).json({
        data: null,
        message: "User deleted successfully",
        meta: null,
      });
    } catch (error) {
      next(error);
    }
  }
  async getAllUsers(req: Request, res: Response, next: NextFunction) {
    try {
      // Implement your logic to get all users here
      const users = await User.find();
      if (!users || users.length === 0) {
        return res.status(404).json({
          data: null,
          message: "No users found",
          meta: null,
        });
      }
       res.status(200).json({
        data: users,
        message: "All users retrieved successfully",
        meta: null,
      });
    } catch (error) {
       next(error);
    }
  }
}

export default UserController;
