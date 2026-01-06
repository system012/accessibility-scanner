import { MongoScanRepository } from "../persistence/mongodb/MongoScanRepository";
import { BullMQService } from "../queue/BullMQService";
import { PuppeteerScanner } from "../scanning/PuppeteerScanner";
import { ScanProcessor } from "../queue/processors/ScanProcessor";
import { ScanValidationService } from "../../domain/scan/services/ScanValidationService";
import { ScanApplicationService } from "../../application/services/ScanApplicationService";
import { ScanExportApplicationService } from "../../application/services/ScanExportApplicationService";
import { ScanController } from "../../presentation/http/controllers/ScanController";
import { IScanRepository } from "../../domain/scan/repositories/IScanRepository";
import { IQueueService } from "../../application/interfaces/IQueueService";
import { IAccessibilityScanner } from "../../application/interfaces/IAccessibilityScanner";
import { IIdGenerator } from "../../application/interfaces/IIdGenerator";
import { IScanExporter } from "../../application/interfaces/IScanExporter";
import { ObjectIdGenerator } from "../id/ObjectIdGenerator";
import { CsvScanExporter } from "../export/CsvScanExporter";

export class DependencyContainer {
  private static scanRepository: IScanRepository;
  private static queueService: IQueueService;
  private static accessibilityScanner: IAccessibilityScanner;
  private static scanProcessor: ScanProcessor;
  private static scanValidationService: ScanValidationService;
  private static scanExporter: IScanExporter;
  private static idGenerator: IIdGenerator;
  private static scanApplicationService: ScanApplicationService;
  private static scanExportApplicationService: ScanExportApplicationService;
  private static scanController: ScanController;

  public static getScanRepository(): IScanRepository {
    if (!this.scanRepository) {
      this.scanRepository = new MongoScanRepository();
    }
    return this.scanRepository;
  }

  public static getQueueService(): BullMQService {
    if (!this.queueService) {
      this.queueService = new BullMQService();
    }
    return this.queueService as BullMQService;
  }

  public static getAccessibilityScanner(): IAccessibilityScanner {
    if (!this.accessibilityScanner) {
      this.accessibilityScanner = new PuppeteerScanner();
    }
    return this.accessibilityScanner;
  }

  public static getScanValidationService(): ScanValidationService {
    if (!this.scanValidationService) {
      this.scanValidationService = new ScanValidationService();
    }
    return this.scanValidationService;
  }

  public static getScanExporter(): IScanExporter {
    if (!this.scanExporter) {
      this.scanExporter = new CsvScanExporter();
    }
    return this.scanExporter;
  }

  public static getIdGenerator(): IIdGenerator {
    if (!this.idGenerator) {
      this.idGenerator = new ObjectIdGenerator();
    }
    return this.idGenerator;
  }

  public static getScanApplicationService(): ScanApplicationService {
    if (!this.scanApplicationService) {
      this.scanApplicationService = new ScanApplicationService(
        this.getScanRepository(),
        this.getQueueService(),
        this.getScanValidationService(),
        this.getIdGenerator()
      );
    }
    return this.scanApplicationService;
  }

  public static getScanExportApplicationService(): ScanExportApplicationService {
    if (!this.scanExportApplicationService) {
      this.scanExportApplicationService = new ScanExportApplicationService(
        this.getScanRepository(),
        this.getScanExporter()
      );
    }
    return this.scanExportApplicationService;
  }

  public static getScanController(): ScanController {
    if (!this.scanController) {
      this.scanController = new ScanController(
        this.getScanApplicationService(),
        this.getScanExportApplicationService()
      );
    }
    return this.scanController;
  }

  public static getScanProcessor(): ScanProcessor {
    if (!this.scanProcessor) {
      this.scanProcessor = new ScanProcessor(
        this.getAccessibilityScanner(),
        this.getScanRepository()
      );
    }
    return this.scanProcessor;
  }

  public static async initialize(): Promise<void> {
    this.getScanRepository();
    this.getAccessibilityScanner();
    this.getScanValidationService();
    this.getScanExporter();
    this.getIdGenerator();
    this.getScanApplicationService();
    this.getScanExportApplicationService();
    this.getScanController();

    const bullMQService = this.getQueueService();
    const scanProcessor = this.getScanProcessor();

    bullMQService.initializeWorker((job) => scanProcessor.process(job));

    console.log("Dependency container initialized");
  }

  public static async cleanup(): Promise<void> {
    if (this.queueService) {
      await this.queueService.close();
    }

    if (this.accessibilityScanner) {
      await this.accessibilityScanner.closeBrowser();
    }

    console.log("Dependency container cleaned up");
  }
}
