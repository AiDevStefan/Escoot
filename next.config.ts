import type { NextConfig } from "next";
import { withMetricaProxy } from "@artginzburg/next-ym/config";

const nextConfig: NextConfig = {
  output: "standalone",
};

export default withMetricaProxy(nextConfig);