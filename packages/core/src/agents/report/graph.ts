import { StateGraph, END } from "@langchain/langgraph";
import { ReportState } from "./state.js";
import { createReportNodes } from "./nodes.js";
import { createChatModel } from "../../llm/factory.js";
import type { AppConfig } from "../../types/config.js";

export function createReportGraph(config: AppConfig) {
  const model = createChatModel(config.llm);
  const nodes = createReportNodes(model, config);

  const graph = new StateGraph(ReportState)
    .addNode("collectData", nodes.collectData)
    .addNode("analyzeData", nodes.analyzeData)
    .addNode("generateReport", nodes.generateReport)
    .addEdge("__start__", "collectData")
    .addEdge("collectData", "analyzeData")
    .addEdge("analyzeData", "generateReport")
    .addEdge("generateReport", END);

  return graph.compile();
}
