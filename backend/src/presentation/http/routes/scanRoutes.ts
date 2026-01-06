import { Router } from "express";
import { ScanController } from "../controllers/ScanController";

export function createScanRoutes(scanController: ScanController): Router {
  const router = Router();

  router.post("/", (req, res, next) =>
    scanController.createScan(req, res, next)
  );
  router.get("/list", (req, res, next) =>
    scanController.listScans(req, res, next)
  );
  router.get("/:id", (req, res, next) =>
    scanController.getScan(req, res, next)
  );
  router.get("/:id/export", (req, res, next) =>
    scanController.exportScanCsv(req, res, next)
  );
  router.put("/:id", (req, res, next) =>
    scanController.updateScan(req, res, next)
  );
  router.delete("/:id", (req, res, next) =>
    scanController.deleteScan(req, res, next)
  );

  return router;
}
