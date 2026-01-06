import puppeteer, { Browser, Page } from "puppeteer";
import axeCore, { AxeResults } from "axe-core";
import { IAccessibilityScanner } from "../../application/interfaces/IAccessibilityScanner";
import { ScanResult } from "../../domain/scan/valueObjects/ScanResult";
import { Environment } from "../config/environment";

export class PuppeteerScanner implements IAccessibilityScanner {
  private browser: Browser | null = null;

  public async scanUrl(url: string): Promise<ScanResult> {
    await this.ensureBrowser();

    const page = await this.browser!.newPage();

    try {
      await page.goto(url, {
        waitUntil: "networkidle2",
        timeout: 30000,
      });

      const handle = await page.evaluateHandle(`
          ${axeCore.source}
          axe.run()
        `);

      const results = await handle.jsonValue() as AxeResults;

      return ScanResult.fromAxeResults(url, results);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      return ScanResult.createError(url, errorMessage);
    } finally {
      await page.close();
    }
  }

  private async ensureBrowser(): Promise<void> {
    if (this.browser) {
      return;
    }

    const config = Environment.get();

    this.browser = await puppeteer.launch({
      headless: config.puppeteer.headless,
      executablePath: config.puppeteer.executablePath,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-accelerated-2d-canvas",
        "--no-first-run",
        "--no-zygote",
        "--disable-gpu",
      ],
    });
  }

  public async closeBrowser(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}
