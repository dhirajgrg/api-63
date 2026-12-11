import dotenv from "dotenv";
dotenv.config();

import http from "http";
import app from "./app";

const httpServer = http.createServer(app);

const PORT = 8000;

httpServer.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`press Ctrl + c to disconnect server ...`);
});

httpServer.on("error", (err) => {
  console.error("Server error:", err);
  process.exit(1);
});
