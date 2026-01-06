import { IScanRepository } from "../../../domain/scan/repositories/IScanRepository";
import { Scan } from "../../../domain/scan/entities/Scan";
import { ScanStatus, ScanStatusEnum } from "../../../domain/scan/valueObjects/ScanStatus";
import { ScanResult } from "../../../domain/scan/valueObjects/ScanResult";
import { ScanResultStatus } from "../../../domain/scan/valueObjects/ScanResultStatus";
import { IScanDocument, ScanModel } from "./ScanSchema";
import { Types } from "mongoose";
import { DatabaseError } from "../../errors/DatabaseError";

export class MongoScanRepository implements IScanRepository {
  public async save(scan: Scan): Promise<void> {
    try {
      const scanDocument = new ScanModel({
        _id: new Types.ObjectId(scan.id),
        urls: scan.urls,
        status: scan.status.getValue(),
        results: scan.results,
        error: scan.error,
        jobId: scan.jobId,
        createdAt: scan.createdAt,
        updatedAt: scan.updatedAt,
      });

      await scanDocument.save();
    } catch (error) {
      throw new DatabaseError('Failed to save scan', {
        cause: error instanceof Error ? error : undefined,
        scanId: scan.id,
      });
    }
  }

  public async findById(scanId: string): Promise<Scan | null> {
    try {
      const document = await ScanModel.findById(new Types.ObjectId(scanId));

      if (!document) {
        return null;
      }

      return this.toDomain(document);
    } catch (error) {
      throw new DatabaseError('Failed to find scan', {
        cause: error instanceof Error ? error : undefined,
        scanId,
      });
    }
  }

  public async findAll(): Promise<Scan[]> {
    try {
      const documents = await ScanModel.find()
        .sort({ createdAt: -1 })
        .select("-results");

      return documents.map((doc) => this.toDomain(doc));
    } catch (error) {
      throw new DatabaseError('Failed to fetch scans', {
        cause: error instanceof Error ? error : undefined,
      });
    }
  }

  public async update(scan: Scan): Promise<void> {
    try {
      await ScanModel.findByIdAndUpdate(
        new Types.ObjectId(scan.id),
        {
          status: scan.status.getValue(),
          results: scan.results,
          error: scan.error,
          jobId: scan.jobId,
          updatedAt: scan.updatedAt,
        }
      );
    } catch (error) {
      throw new DatabaseError('Failed to update scan', {
        cause: error instanceof Error ? error : undefined,
        scanId: scan.id,
      });
    }
  }

  public async delete(scanId: string): Promise<void> {
    try {
      await ScanModel.findByIdAndDelete(new Types.ObjectId(scanId));
    } catch (error) {
      throw new DatabaseError('Failed to delete scan', {
        cause: error instanceof Error ? error : undefined,
        scanId,
      });
    }
  }

  public async getPendingScansCount(): Promise<number> {
    try {
      return await ScanModel.countDocuments({
        status: { $in: [ScanStatusEnum.PENDING, ScanStatusEnum.RUNNING] },
      });
    } catch (error) {
      throw new DatabaseError('Failed to count pending scans', {
        cause: error instanceof Error ? error : undefined,
      });
    }
  }

  private toDomain(document: IScanDocument): Scan {
    const results = (document.results || []).map((resultDoc) =>
      new ScanResult(
        resultDoc.url,
        ScanResultStatus.fromString(resultDoc.status),
        resultDoc.violations || [],
        resultDoc.passes || 0,
        resultDoc.timestamp,
        resultDoc.error
      )
    );

    return new Scan(
      document._id.toHexString(),
      document.urls,
      ScanStatus.fromString(document.status),
      document.createdAt,
      document.updatedAt,
      results,
      document.error,
      document.jobId
    );
  }
}
