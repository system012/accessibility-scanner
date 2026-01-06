import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("scan", "routes/scan.tsx"),
  route("scan/:id", "routes/scan.$id.tsx"),
  route("scan/list", "routes/scan.list.tsx"),
] satisfies RouteConfig;
