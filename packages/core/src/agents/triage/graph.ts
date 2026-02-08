import { StateGraph, END } from "@langchain/langgraph";
import { TriageState } from "./state.js";
import { createTriageNodes } from "./nodes.js";
import { createChatModel } from "../../llm/factory.js";
import type { AppConfig } from "../../types/config.js";

export function createTriageGraph(config: AppConfig) {
  const model = createChatModel(config.llm);
  const nodes = createTriageNodes(model, config);

  const graph = new StateGraph(TriageState)
    .addNode("fetchIssues", nodes.fetchIssues)
    .addNode("selectNextIssue", nodes.selectNextIssue)
    .addNode("categorizeAndSummarize", nodes.categorizeAndSummarize)
    .addNode("findSimilarIssues", nodes.findSimilarIssues)
    .addNode("proposeSolution", nodes.proposeSolution)
    .addNode("saveResults", nodes.saveResults)
    .addEdge("__start__", "fetchIssues")
    .addEdge("fetchIssues", "selectNextIssue")
    .addConditionalEdges("selectNextIssue", (state) => {
      if (state.completed || !state.currentIssue) {
        return "end";
      }
      return "categorize";
    }, { categorize: "categorizeAndSummarize", end: END })
    .addConditionalEdges("categorizeAndSummarize", (state) => {
      if (!state.currentTriage) {
        return "skip";
      }
      return "findSimilar";
    }, { findSimilar: "findSimilarIssues", skip: "saveResults" })
    .addEdge("findSimilarIssues", "proposeSolution")
    .addEdge("proposeSolution", "saveResults")
    .addConditionalEdges("saveResults", (state) => {
      if (state.currentIndex >= state.issues.length) {
        return "end";
      }
      return "next";
    }, { next: "selectNextIssue", end: END });

  return graph.compile();
}
