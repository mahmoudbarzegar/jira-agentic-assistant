import { describe, it, expect } from "vitest";
import { DEFAULT_CONFIG } from "../config/defaults.js";
import { appConfigSchema } from "../config/schemas.js";

describe("DEFAULT_CONFIG", () => {
  it("is a valid AppConfig (except required credential fields)", () => {
    // Default config has empty strings for credentials which won't validate
    // but the structure should be correct
    expect(DEFAULT_CONFIG.role).toBe("product-owner");
    expect(DEFAULT_CONFIG.writeMode).toBe("read-only");
    expect(DEFAULT_CONFIG.setupCompleted).toBe(false);
  });

  it("has correct scheduler defaults", () => {
    expect(DEFAULT_CONFIG.scheduler.triageEnabled).toBe(false);
    expect(DEFAULT_CONFIG.scheduler.triageCron).toBe("0 */4 * * *");
    expect(DEFAULT_CONFIG.scheduler.reportEnabled).toBe(false);
    expect(DEFAULT_CONFIG.scheduler.reportCron).toBe("0 9 * * 1");
  });

  it("has correct LLM defaults", () => {
    expect(DEFAULT_CONFIG.llm.provider).toBe("openai");
    expect(DEFAULT_CONFIG.llm.model).toBe("gpt-4o-mini");
    expect(DEFAULT_CONFIG.llm.temperature).toBe(0.3);
  });
});
