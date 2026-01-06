import mongoose from "mongoose";
import { Environment } from "./environment";

let databaseInstance: DatabaseConnection | null = null;

export class DatabaseConnection {
  private isConnected = false;

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private constructor() {}

  public static getInstance(): DatabaseConnection {
    databaseInstance ??= new DatabaseConnection();
    return databaseInstance;
  }

  public async connect(): Promise<void> {
    if (this.isConnected) {
      console.log("Database already connected");
      return;
    }

    try {
      const config = Environment.get();

      await mongoose.connect(config.mongodb.uri);

      this.isConnected = true;
      console.log("MongoDB connected successfully");

      mongoose.connection.on("error", (error) => {
        console.error("MongoDB connection error:", error);
        this.isConnected = false;
      });

      mongoose.connection.on("disconnected", () => {
        console.warn("MongoDB disconnected");
        this.isConnected = false;
      });
    } catch (error) {
      console.error("Failed to connect to MongoDB:", error);
      throw new Error(
        `Database connection failed: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  public async disconnect(): Promise<void> {
    if (!this.isConnected) {
      return;
    }

    try {
      await mongoose.disconnect();
      this.isConnected = false;
      console.log("MongoDB disconnected successfully");
    } catch (error) {
      console.error("Error disconnecting from MongoDB:", error);
      throw error;
    }
  }

  public getConnection(): typeof mongoose {
    if (!this.isConnected) {
      throw new Error("Database not connected. Call connect() first.");
    }
    return mongoose;
  }
}
