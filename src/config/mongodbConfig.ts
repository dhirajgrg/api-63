import dns from "dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import mongoose from "mongoose";
import { appConfig } from "./appConfig";

(async () => {
  try {
    await mongoose.connect(appConfig.mongoUri as string, {
      dbName: appConfig.dbName,
      autoCreate: true,
      autoIndex: true,
    });
    console.log("=== Connected to MongoDB ===");
  } catch (err) {
    console.error("=== Failed to connect to MongoDB ===", err);
    process.exit(1);
  }
})();
