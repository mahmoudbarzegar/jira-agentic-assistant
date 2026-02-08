import { describe, it, expect } from "vitest";
import { createChatModel } from "../llm/factory.js";
import { ChatOpenAI } from "@langchain/openai";
import { ChatOllama } from "@langchain/ollama";

describe("createChatModel", () => {
  it("creates ChatOpenAI for openai provider", () => {
    const model = createChatModel({
      provider: "openai",
      apiKey: "sk-test",
      model: "gpt-4o-mini",
      temperature: 0.3,
    });
    expect(model).toBeInstanceOf(ChatOpenAI);
  });

  it("creates ChatOllama for ollama provider", () => {
    const model = createChatModel({
      provider: "ollama",
      baseUrl: "http://localhost:11434",
      model: "llama3",
      temperature: 0.5,
    });
    expect(model).toBeInstanceOf(ChatOllama);
  });

  it("creates ChatOpenAI for openai-compatible provider", () => {
    const model = createChatModel({
      provider: "openai-compatible",
      apiKey: "test-key",
      baseUrl: "http://localhost:8080/v1",
      model: "local-model",
      temperature: 0.2,
    });
    expect(model).toBeInstanceOf(ChatOpenAI);
  });

  it("throws for unsupported provider", () => {
    expect(() =>
      createChatModel({
        provider: "unsupported" as "openai",
        model: "test",
        temperature: 0.3,
      })
    ).toThrow("Unsupported LLM provider");
  });
});
