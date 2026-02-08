import { describe, it, expect } from "vitest";
import { ROLES, ROLE_METADATA } from "../types/roles.js";
import { ROLE_PROMPTS } from "../llm/prompts/roles.js";

describe("roles", () => {
  it("has 6 defined roles", () => {
    expect(ROLES).toHaveLength(6);
  });

  it("has metadata for every role", () => {
    for (const role of ROLES) {
      expect(ROLE_METADATA[role]).toBeDefined();
      expect(ROLE_METADATA[role].label).toBeTruthy();
      expect(ROLE_METADATA[role].description).toBeTruthy();
    }
  });

  it("has prompts for every role", () => {
    for (const role of ROLES) {
      expect(ROLE_PROMPTS[role]).toBeDefined();
      expect(ROLE_PROMPTS[role].length).toBeGreaterThan(0);
    }
  });

  it("product-owner prompt focuses on business value", () => {
    expect(ROLE_PROMPTS["product-owner"]).toContain("Business value");
  });

  it("developer prompt focuses on technical aspects", () => {
    expect(ROLE_PROMPTS["developer"]).toContain("Technical root cause");
  });

  it("qa-engineer prompt focuses on testing", () => {
    expect(ROLE_PROMPTS["qa-engineer"]).toContain("Test case");
  });
});
