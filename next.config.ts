import type { NextConfig } from "next";
const legacy: Record<string, string> = {
  index: "",
  dashboard: "overview",
  login: "login",
  register: "register",
  profile: "profile",
  accounts: "accounts",
  transactions: "transactions",
  "investor-dashboard": "investor",
};
const config: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/api/:path*",
          destination:
            (process.env.API_ORIGIN || "http://127.0.0.1:8000") + "/api/:path*",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    const investorActions = {
      "financial-data": "financial-data",
      documents: "documents",
      "submit-application": "partnership-application",
    };
    return [
      ...Object.entries(investorActions).map(([action, endpoint]) => ({
        source: "/investor-dashboard.php",
        has: [{ type: "query" as const, key: "action", value: action }],
        destination: "/api/investor/" + endpoint,
        permanent: false,
      })),
      ...Object.entries(legacy).map(([source, destination]) => ({
        source: "/" + source + ".php",
        destination: "/" + destination,
        permanent: false,
      })),
    ];
  },
};
export default config;
