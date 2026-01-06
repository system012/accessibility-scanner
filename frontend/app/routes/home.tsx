import type { Route } from "./+types/home";
import { LandingPage } from "../pages/LandingPage";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Accessibility Scanner - Make Your Website Accessible" },
    { name: "description", content: "Free accessibility scanner powered by axe-core. Scan your website for accessibility issues and get detailed reports." },
  ];
}

export default LandingPage;
