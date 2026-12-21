import { appConfig } from "../config/appConfig";
import crypto from "crypto";
import jwt from "jsonwebtoken";

export const mapImage = (image: Express.Multer.File, dir: string) => {
  return {
    url: appConfig.staticPath + dir + "/" + image?.filename,
    path: image?.path,
    filename: image?.filename,
    mimetype: image?.mimetype,
    size: image?.size,
  };
};

export const generateSessionToken = (id: string, role: string) => {
  return jwt.sign({ id, role }, appConfig.jwtSecret as string, {
    expiresIn: appConfig.jwtExpiresIn as jwt.SignOptions["expiresIn"],
  });
};

export const generateRefreshToken = (id: string) => {
  return jwt.sign({ id }, appConfig.refreshTokenSecret as string, {
    expiresIn: appConfig.refreshTokenExpiresIn as jwt.SignOptions["expiresIn"],
  });
};

export const verifySessionToken = (token: string) => {
  return jwt.verify(token, appConfig.jwtSecret as string);
};

export const verifyRefreshToken = (token: string) => {
  return jwt.verify(token, appConfig.refreshTokenSecret as string);
};

export const generateResetToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

export const hashToken = (token: string) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};