import { Queue, Worker, Job } from "bullmq";
import {
  IQueueService,
  QueueJobData,
} from "../../application/interfaces/IQueueService";
import { Environment } from "../config/environment";

export class BullMQService implements IQueueService {
  private queue: Queue;
  private worker: Worker | null = null;

  constructor() {
    const config = Environment.get();

    this.queue = new Queue("accessibility-scan", {
      connection: {
        host: config.redis.host,
        port: config.redis.port,
      },
      defaultJobOptions: {
        removeOnComplete: 100,
        removeOnFail: 50,
        attempts: config.queue.maxRetries,
        backoff: {
          type: "exponential",
          delay: 2000,
        },
      },
    });
  }

  public async addScanJob(scanId: string, urls: string[]): Promise<string> {
    const jobData: QueueJobData = {
      scanId,
      urls,
    };

    const job = await this.queue.add("scan-urls", jobData);

    if (!job.id) {
      throw new Error("Failed to create job: no job ID returned");
    }

    return job.id;
  }

  public async getJobStatus(
    jobId: string
  ): Promise<"pending" | "running" | "completed" | "error" | null> {
    const job = await this.queue.getJob(jobId);

    if (!job) {
      return null;
    }

    const state = await job.getState();

    switch (state) {
      case "waiting":
      case "delayed":
        return "pending";
      case "active":
        return "running";
      case "completed":
        return "completed";
      case "failed":
        return "error";
      default:
        return null;
    }
  }

  public async removeScanJob(jobId: string): Promise<void> {
    const job = await this.queue.getJob(jobId);

    if (!job) {
      return;
    }

    const state = await job.getState();

    if (state === "active") {
      console.warn(
        `Job ${jobId} is currently being processed and cannot be removed. It will be cleaned up automatically.`
      );
      return;
    }

    await job.remove();
  }

  public initializeWorker(
    processor: (job: Job<QueueJobData>) => Promise<void>
  ): void {
    if (this.worker) {
      throw new Error("Worker already initialized");
    }

    const config = Environment.get();

    this.worker = new Worker("accessibility-scan", processor, {
      connection: {
        host: config.redis.host,
        port: config.redis.port,
      },
      concurrency: config.queue.concurrency,
    });

    this.worker.on("completed", (job) => {
      console.log(`Job ${job.id} completed successfully`);
    });

    this.worker.on("failed", (job, error) => {
      console.error(`Job ${job?.id} failed:`, error);
    });
  }

  public async close(): Promise<void> {
    if (this.worker) {
      await this.worker.close();
    }
    await this.queue.close();
  }
}
