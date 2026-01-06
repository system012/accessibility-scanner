import type { Route } from "./+types/scan.$id";
import { ScanDetailsPage } from "../pages/ScanDetailsPage";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Scan Results - Accessibility Scanner" },
    { name: "description", content: "View accessibility scan results" },
  ];
}

export default ScanDetailsPage;
