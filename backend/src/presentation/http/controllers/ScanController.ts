import { Request, Response, NextFunction } from "express";
import { ScanApplicationService } from "../../../application/services/ScanApplicationService";
import { ScanExportApplicationService } from "../../../application/services/ScanExportApplicationService";
import { CreateScanRequest } from "../../../application/dtos/CreateScanRequest";
import { UpdateScanRequest } from "../../../application/dtos/UpdateScanRequest";

export class ScanController {
  constructor(
    private readonly scanApplicationService: ScanApplicationService,
    private readonly exportApplicationService: ScanExportApplicationService
  ) {}

  public async createScan(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const request = new CreateScanRequest(req.body?.urls);
      const scanResponse =
        await this.scanApplicationService.createScan(request);

      res.status(201).json(scanResponse);
    } catch (error) {
      next(error);
    }
  }

  public async getScan(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { id } = req.params;
      const scan = await this.scanApplicationService.getScanById(id);

      res.json(scan);
    } catch (error) {
      next(error);
    }
  }

  public async listScans(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const scans = await this.scanApplicationService.getAllScans();
      res.json({
        scans,
        total: scans.length,
      });
    } catch (error) {
      next(error);
    }
  }

  public async updateScan(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { id } = req.params;
      const request = new UpdateScanRequest(
        req.body.urls,
        req.body.status,
        req.body.results,
        req.body.error
      );

      const updatedScan = await this.scanApplicationService.updateScan(
        id,
        request
      );

      res.status(200).json(updatedScan);
    } catch (error) {
      next(error);
    }
  }

  public async deleteScan(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { id } = req.params;

      await this.scanApplicationService.deleteScan(id);

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }

  public async exportScanCsv(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { id } = req.params;

      const { stream, filename } = await this.exportApplicationService.exportScan(id);

      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${filename}"`
      );
      res.setHeader("Cache-Control", "no-cache");

      stream.on("error", (error) => {
        console.error("CSV streaming error:", error);
        stream.destroy();
      });

      stream.pipe(res);
    } catch (error) {
      next(error);
    }
  }
}
