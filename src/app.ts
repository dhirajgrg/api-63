import express, { type Request, type Response , type NextFunction } from "express";
import path from "path";
import morgan from "morgan";
import router from "./router/router";
import { CustomError, globalErrorHandler } from "./middlewares/globalErrorHandleMiddleware";

const app = express();
app.use(
  express.json({
    limit: "3mb",
  }),
);
app.use(express.urlencoded({ extended: true }));
app.use("/images", express.static(path.resolve("./public/uploads")));
app.use(morgan("dev"));

app.use("/health", (req: Request, res: Response) => {
  res.status(200).json({
    data: null,
    message: "Healthy OK!",
    meta: null,
  });
});

app.use("/api/v1", router);



app.use((req: Request, res: Response, next: NextFunction) => {
  next(new CustomError("Not Found", 404));
});



app.use(globalErrorHandler);

export default app;
