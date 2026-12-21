import http from "http";
import app from "./app";
import { appConfig } from "./config/appConfig";

const httpServer = http.createServer(app);

httpServer.listen(appConfig.port, () => {
  console.log(`Server is running on port ${appConfig.port}`);
  console.log(`press Ctrl + c to disconnect server ...`);
});

httpServer.on("error", (err) => {
  console.error("Server error:", err);
  process.exit(1);
});
