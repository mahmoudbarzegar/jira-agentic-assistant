import { ChatOpenAI } from "@langchain/openai";
import { ChatOllama } from "@langchain/ollama";
import type { BaseChatModel } from "@langchain/core/language_models/chat_models";
import type { LlmConfig } from "../types/config.js";

export function createChatModel(config: LlmConfig): BaseChatModel {
  switch (config.provider) {
    case "openai":
      return new ChatOpenAI({
        openAIApiKey: config.apiKey,
        modelName: config.model,
        temperature: config.temperature,
      });

    case "ollama":
      return new ChatOllama({
        baseUrl: config.baseUrl || "http://localhost:11434",
        model: config.model,
        temperature: config.temperature,
      });

    case "openai-compatible":
      return new ChatOpenAI({
        openAIApiKey: config.apiKey || "not-needed",
        modelName: config.model,
        temperature: config.temperature,
        configuration: {
          baseURL: config.baseUrl,
        },
      });

    default:
      throw new Error(`Unsupported LLM provider: ${config.provider}`);
  }
}

export async function testLlmConnection(
  config: LlmConfig
): Promise<{ success: boolean; message: string }> {
  try {
    const model = createChatModel(config);
    const response = await model.invoke("Say hello in one word.");
    const text =
      typeof response.content === "string"
        ? response.content
        : JSON.stringify(response.content);
    return {
      success: true,
      message: `Connected successfully. Model responded: "${text.substring(0, 50)}"`,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error occurred";
    return { success: false, message: `Connection failed: ${message}` };
  }
}
