import { describe, expect, it } from "vitest";
import { ResponseRequestSchema, StreamEventSchema } from "./schemas";

describe("boundary schemas", () => {
  it("rejects unknown ticket IDs", () => {
    expect(ResponseRequestSchema.safeParse({ ticketId: "T-9999" }).success).toBe(false);
  });

  it("defaults requests to the healthy deterministic route", () => {
    expect(ResponseRequestSchema.parse({ ticketId: "T-1842" }).faultMode).toBe("none");
  });

  it("rejects malformed stream parts", () => {
    expect(StreamEventSchema.safeParse({ type: "text-delta", delta: 42 }).success).toBe(false);
  });
});
