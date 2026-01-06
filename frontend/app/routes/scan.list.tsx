import type { Route } from "./+types/scan.list";
import { ScanHistoryPage } from "../pages/ScanHistoryPage";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Scan History - Accessibility Scanner" },
    { name: "description", content: "View all accessibility scans" },
  ];
}

export default ScanHistoryPage;
