import { Router } from "express";
import { createScanRoutes } from "./scanRoutes";
import { ScanController } from "../controllers/ScanController";

export function createRoutes(scanController: ScanController): Router {
  const router = Router();

  router.use("/scan", createScanRoutes(scanController));

  return router;
}
