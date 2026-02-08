import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@jira-assistant/core"],
  serverExternalPackages: [
    "node-json-db",
    "node-cron",
    "jira.js",
    "@langchain/core",
    "@langchain/openai",
    "@langchain/ollama",
    "@langchain/langgraph",
  ],
};

export default nextConfig;
