import express from "express";
import cors from "cors";
import { Environment } from "./infrastructure/config/environment";
import { DatabaseConnection } from "./infrastructure/config/database";
import { DependencyContainer } from "./infrastructure/container/DependencyContainer";
import { createRoutes } from "./presentation/http/routes";
import { errorHandler } from "./presentation/http/middleware/errorHandler";

async function startServer() {
  try {
    console.log("Starting Accessibility Scanner Backend...");

    const config = Environment.load();
    console.log("Environment configuration loaded");

    const dbConnection = DatabaseConnection.getInstance();
    await dbConnection.connect();
    console.log("Database connected");

    await DependencyContainer.initialize();
    console.log("Dependencies initialized");

    const app = express();

    app.use(cors());
    app.use(express.json());

    const scanController = DependencyContainer.getScanController();
    const routes = createRoutes(scanController);
    app.use("/api", routes);
    app.use("/health", (_, res) => {
      res.status(200).json({ status: "OK", timestamp: new Date().toISOString() });
    });

    app.use(errorHandler);

    const server = app.listen(config.port, () => {
      console.log(`Server running on port ${config.port}`);
    });

    const gracefulShutdown = async (signal: string) => {
      console.log(`\nReceived ${signal}, shutting down gracefully...`);

      server.close(async () => {
        console.log("HTTP server closed");

        try {
          await DependencyContainer.cleanup();
          await dbConnection.disconnect();

          console.log("All connections closed. Exiting...");
          process.exit(0);
        } catch (error) {
          console.error("Error during shutdown:", error);
          process.exit(1);
        }
      });

      setTimeout(() => {
        console.error("Forcefully shutting down after timeout");
        process.exit(1);
      }, 10000);
    };

    process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
    process.on("SIGINT", () => gracefulShutdown("SIGINT"));
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
