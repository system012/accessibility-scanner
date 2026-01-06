import type { Route } from "./+types/scan";
import { NewScanPage } from "../pages/NewScanPage";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "New Scan - Accessibility Scanner" },
    { name: "description", content: "Create a new accessibility scan" },
  ];
}

export default NewScanPage;
