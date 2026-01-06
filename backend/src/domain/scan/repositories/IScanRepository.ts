import { Scan } from "../entities/Scan";

export interface IScanRepository {
  save(scan: Scan): Promise<void>;
  findById(scanId: string): Promise<Scan | null>;
  findAll(): Promise<Scan[]>;
  update(scan: Scan): Promise<void>;
  delete(scanId: string): Promise<void>;
}
