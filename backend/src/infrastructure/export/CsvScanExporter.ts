import { format } from "@fast-csv/format";
import { Scan } from "../../domain/scan/entities/Scan";
import { Readable } from "stream";
import { IScanExporter } from "../../application/interfaces/IScanExporter";

interface CsvRow {
  scanId: string;
  scanStatus: string;
  scanCreatedAt: string;
  scanUpdatedAt: string;
  scanError?: string;
  url: string;
  urlStatus: string;
  urlTimestamp: string;
  urlError?: string;
  passes: number;
  violationId?: string;
  impact?: string;
  description?: string;
  help?: string;
  helpUrl?: string;
  nodeHtml?: string;
}

export class CsvScanExporter implements IScanExporter {
  readonly contentType = "text/csv";
  readonly fileExtension = "csv";

  public export(scan: Scan): Readable {
    const csvStream = format({
      headers: true,
      delimiter: ",",
      quote: '"',
      escape: '"',
      writeBOM: true,
    });

    process.nextTick(() => {
    const rows = this.transformScanToCsvRows(scan);

      for (const row of rows) {
        csvStream.write(row);
      }
      csvStream.end();
    });

    return csvStream;
  }

  private transformScanToCsvRows(scan: Scan): CsvRow[] {
    const rows: CsvRow[] = [];

    const scanMetadata = {
      scanId: scan.id,
      scanStatus: scan.status.getValue(),
      scanCreatedAt: scan.createdAt.toISOString(),
      scanUpdatedAt: scan.updatedAt.toISOString(),
      scanError: scan.error,
    };

    if (scan.results.length === 0) {
      rows.push({
        ...scanMetadata,
        url: "",
        urlStatus: "",
        urlTimestamp: "",
        passes: 0,
      });
      return rows;
    }

    for (const result of scan.results) {
      const resultMetadata = {
        ...scanMetadata,
        url: result.url,
        urlStatus: result.status.getValue(),
        urlTimestamp: result.timestamp.toISOString(),
        urlError: result.error,
        passes: result.passes,
      };

      if (result.violations.length === 0) {
        rows.push(resultMetadata);
        continue;
      }

      for (const violation of result.violations) {
        if (violation.nodes.length === 0) {
          rows.push({
            ...resultMetadata,
            violationId: violation.id,
            impact: violation.impact,
            description: violation.description,
            help: violation.help,
            helpUrl: violation.helpUrl,
          });
          continue;
        }

        for (const node of violation.nodes) {
          rows.push({
            ...resultMetadata,
            violationId: violation.id,
            impact: violation.impact,
            description: violation.description,
            help: violation.help,
            helpUrl: violation.helpUrl,
            nodeHtml: node.html,
          });
        }
      }
    }

    return rows;
  }
}
