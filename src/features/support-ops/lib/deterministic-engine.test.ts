import { describe, expect, it } from "vitest";
import { chunkAnswer, resolveTicket } from "./deterministic-engine";

describe("deterministic resolution engine", () => {
  it("returns a grounded answer with matching citations", () => {
    const resolution = resolveTicket("T-1842");

    expect(resolution.groundedness).toBe(1);
    expect(resolution.citations).toHaveLength(2);
    expect(resolution.answer).toContain("[KB-12]");
    expect(resolution.answer).toContain("[POL-04]");
  });

  it("requires human approval for every structured action", () => {
    const resolution = resolveTicket("T-1842");

    expect(resolution.suggestions.every((action) => action.requiresApproval)).toBe(true);
    expect(resolution.suggestions.find((action) => action.type === "escalate")?.risk).toBe("high");
  });

  it("preserves the answer when creating stream chunks", () => {
    const answer = resolveTicket("T-1841").answer;

    expect(chunkAnswer(answer).join("")).toBe(answer);
  });
});
