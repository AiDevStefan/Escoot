import type { NextConfig } from "next";
import { withMetricaProxy } from "@artginzburg/next-ym/config";

const nextConfig: NextConfig = {
  /* другие настройки если есть */
};

export default withMetricaProxy(nextConfig);