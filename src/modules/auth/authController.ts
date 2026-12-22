import { type Request, type Response, type NextFunction } from "express";
import bcrypt from "bcryptjs";
import { JwtPayload } from "jsonwebtoken";
import {
  generateRefreshToken,
  generateResetToken,
  generateSessionToken,
  hashToken,
  mapImage,
  verifyRefreshToken,
} from "../../utilities/helper";
import { sendMail } from "../../utilities/mailer";
import { appConfig } from "../../config/appConfig";
import User from "../../models/userModels";
import { CustomError } from "../../middlewares/globalErrorHandleMiddleware";

// Module-level so handlers still work when passed unbound to the router
const setRefreshCookie = (res: Response, token: string) => {
  res.cookie("refreshToken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });
};

const setSessionCookie = (res: Response, token: string) => {
  res.cookie("sessionToken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });
};

const clearAuthCookies = (res: Response) => {
  for (const name of ["sessionToken", "refreshToken"]) {
    res.clearCookie(name, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });
  }
};

class AuthController {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password, confirmPassword, role } = req.body;
      if (!email || !password || !confirmPassword) {
        return res.status(400).json({
          data: null,
          message: "Email, password, and confirm password are required",
          meta: null,
        });
      }

      if (password !== confirmPassword) {
        return res.status(400).json({
          data: null,
          message: "Password and confirm password do not match",
          meta: null,
        });
      }

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({
          data: null,
          message: "Email is already registered",
          meta: null,
        });
      }

      let image;
      if (req.file) {
        image = mapImage(req.file as Express.Multer.File, "users");
      }

      const user = new User({
        email,
        password,
        role,
        image: image ? image : undefined,
      });

      // Save only after the tokens exist, so a failure leaves no account behind
      const sessionToken = generateSessionToken(user._id.toString(), user.role);
      const newRefreshToken = generateRefreshToken(user._id.toString());
      user.refreshTokenHash = hashToken(newRefreshToken);
      await user.save();
      setRefreshCookie(res, newRefreshToken);
      setSessionCookie(res, sessionToken);

      return res.status(200).json({
        data: {
          id: user._id,
          email: user.email,
          role: user.role,
          image: user.image,
          sessionToken,
        },
        message: "Registration successful",
        meta: null,
      });
    } catch (error) {
      return next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        throw new CustomError("Email and password are required", 400);
      }

      const user = await User.findOne({ email }).select("+refreshTokenHash");
      if (!user) {
        throw new CustomError("Invalid credentials", 401);
      }

      const isPasswordMatched = await bcrypt.compare(password, user.password);
      if (!isPasswordMatched) {
        throw new CustomError("Invalid credentials", 401);
      }

      const sessionToken = generateSessionToken(user._id.toString(), user.role);
      const newRefreshToken = generateRefreshToken(user._id.toString());
      user.refreshTokenHash = hashToken(newRefreshToken);
      await user.save();
      setRefreshCookie(res, newRefreshToken);
      setSessionCookie(res, sessionToken);

      res.status(200).json({
        data: {
          id: user._id,
          email: user.email,
          role: user.role,
          image: user.image,
          sessionToken,
        },
        message: "Login successful",
        meta: null,
      });
    } catch (error) {
      next(error);
    }
  }

  async logout(req: Request, res: Response, next: NextFunction) {
    try {
      const token = req.cookies?.refreshToken as string | undefined;

      if (token) {
        try {
          const decoded = verifyRefreshToken(token) as JwtPayload;
          const userId = decoded?.id as string | undefined;

          if (userId) {
            await User.findByIdAndUpdate(userId, { refreshTokenHash: null });
          }
        } catch (error) {
          clearAuthCookies(res);
          res.status(200).json({
            data: null,
            message: "Logout successful",
            meta: null,
          });
          return;
        }
      }

      clearAuthCookies(res);
      res.status(200).json({
        data: null,
        message: "Logout successful",
        meta: null,
      });
    } catch (error) {
      next(error);
    }
  }

  async me(req: Request, res: Response, next: NextFunction) {
    try {
      // Implement your logic to get the current user's information here
      const userId = req.user?.id as string | undefined;
      if (!userId) {
        throw new CustomError("User not found", 404);
      }

      const user = await User.findById(userId);
      if (!user) {
        throw new CustomError("User not found", 404);
      }

      res.status(200).json({
        data: {
          id: user._id,
          email: user.email,
          role: user.role,
          image: user.image,
        },
        message: "User information retrieved successfully",
        meta: null,
      });
      return;

      // The following code is unreachable due to the return statement above
      // res.status(200).json({
      //   data: null,
      //   message: "User information retrieved successfully",
      //   meta: null,
      // });
    } catch (error) {
      next(error);
    }
  }

  async refreshSession(req: Request, res: Response, next: NextFunction) {
    try {
      const token = req.cookies?.refreshToken as string | undefined;
      if (!token) {
        throw new CustomError("Refresh token not found", 401);
      }

      const decoded = verifyRefreshToken(token) as JwtPayload;
      const userId = decoded?.id as string | undefined;
      if (!userId) {
        throw new CustomError("Invalid refresh token", 401);
      }

      const user = await User.findById(userId).select("+refreshTokenHash");
      if (!user || !user.refreshTokenHash) {
        throw new CustomError("Invalid refresh token", 401);
      }

      const tokenHash = hashToken(token);
      if (tokenHash !== user.refreshTokenHash) {
        throw new CustomError("Invalid refresh token", 401);
      }

      const sessionToken = generateSessionToken(user._id.toString(), user.role);
      const newRefreshToken = generateRefreshToken(user._id.toString());
      user.refreshTokenHash = hashToken(newRefreshToken);
      await user.save();
      setRefreshCookie(res, newRefreshToken);
      setSessionCookie(res, sessionToken);

      res.status(200).json({
        data: {
          sessionToken,
        },
        message: "Session refreshed successfully",
        meta: null,
      });
    } catch (error) {
      next(error);
    }
  }

  async forgetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.body;
      const genericResponse = {
        data: null,
        message:
          "If an account with that email exists, a password reset link has been sent",
        meta: null,
      };

      const user = await User.findOne({ email });
      if (!user) {
        // Same response as success so emails can't be enumerated
        return res.status(200).json(genericResponse);
      }

      const resetToken = generateResetToken();
      user.passwordResetTokenHash = hashToken(resetToken);
      user.passwordResetExpires = new Date(
        Date.now() + appConfig.resetPasswordExpiresInMinutes * 60 * 1000,
      );
      await user.save();

      const resetUrl = `${appConfig.clientUrl}/reset-password?token=${resetToken}`;
      try {
        await sendMail(
          user.email,
          "Reset your password",
          `<p>You requested a password reset.</p>
           <p><a href="${resetUrl}">Click here to reset your password</a></p>
           <p>This link expires in ${appConfig.resetPasswordExpiresInMinutes} minutes. If you did not request this, ignore this email.</p>`,
        );
      } catch (mailError) {
        // Don't leave a usable token behind if the email never went out
        user.passwordResetTokenHash = undefined;
        user.passwordResetExpires = undefined;
        await user.save();
        throw new CustomError("Could not send reset email, try again later", 500);
      }

      return res.status(200).json(genericResponse);
    } catch (error) {
      return next(error);
    }
  }

  async resetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { token, newPassword ,confirmPassword} = req.body;

      const user = await User.findOne({
        passwordResetTokenHash: hashToken(token),
        passwordResetExpires: { $gt: new Date() },
      }).select("+passwordResetTokenHash +passwordResetExpires +refreshTokenHash");

      if (!user) {
        throw new CustomError("Invalid or expired reset token", 400);
      }

      // The pre-save hook hashes the password
      if (newPassword !== confirmPassword) {
        throw new CustomError("Passwords do not match", 400);
      }
      user.password = newPassword;
      user.passwordResetTokenHash = undefined;
      user.passwordResetExpires = undefined;
      // Revoke existing sessions after a password change
      user.refreshTokenHash = undefined;
      await user.save();

      clearAuthCookies(res);
      return res.status(200).json({
        data: null,
        message: "Password reset successful, please log in again",
        meta: null,
      });
    } catch (error) {
      return next(error);
    }
  }
}

export default AuthController;
