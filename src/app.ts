import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import cookieParser from "cookie-parser";
import path from "path";
import morgan from "morgan";
import router from "./router/router";
import {
  CustomError,
  globalErrorHandler,
} from "./middlewares/globalErrorHandleMiddleware";

//mongo connection
import "./config/mongodbConfig";
  

const app = express();

//middlewares
app.use(cookieParser());
app.use(
  express.json({
    limit: "3mb",
  }),
);
app.use(express.urlencoded({ extended: true }));
app.use("/images", express.static(path.resolve("./public/uploads")));
app.use(morgan("dev"));


//health check endpoint
app.use("/health", (req: Request, res: Response) => {
  res.status(200).json({
    data: null,
    message: "Healthy OK!",
    meta: null,
  });
});


//api routes
app.use("/api/v1", router);


//handle 404 errors NOT-FOUND
app.use((req: Request, res: Response, next: NextFunction) => {
  next(new CustomError("Not Found", 404));
});


//global error handler
app.use(globalErrorHandler);

export default app;
