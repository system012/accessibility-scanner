import { Readable } from 'stream';
import { Scan } from '../../domain/scan/entities/Scan';

export interface IScanExporter {
  export(scan: Scan): Readable;
  readonly contentType: string;
  readonly fileExtension: string;
}
