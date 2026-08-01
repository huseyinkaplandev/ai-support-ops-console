import { z } from "zod";

export const TicketIdSchema = z.enum(["T-1842", "T-1841", "T-1839", "T-1836"]);

export const ResponseRequestSchema = z.object({
  ticketId: TicketIdSchema,
  faultMode: z.enum(["none", "transport"]).default("none"),
});

export const CitationSchema = z.object({
  id: z.string(),
  title: z.string(),
  section: z.string(),
  excerpt: z.string(),
});

export const ActionSuggestionSchema = z.object({
  id: z.string(),
  type: z.enum(["tag", "assign", "escalate"]),
  label: z.string(),
  reason: z.string(),
  risk: z.enum(["low", "medium", "high"]),
  requiresApproval: z.boolean(),
  payload: z.record(z.string(), z.string()),
});

export const ResolutionSchema = z.object({
  answer: z.string(),
  citations: z.array(CitationSchema).min(1),
  suggestions: z.array(ActionSuggestionSchema),
  confidence: z.number().min(0).max(1),
  groundedness: z.number().min(0).max(1),
  retrievalMs: z.number().int().nonnegative(),
});

export const StreamEventSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("meta"), confidence: z.number(), groundedness: z.number(), retrievalMs: z.number() }),
  z.object({ type: z.literal("text-delta"), delta: z.string() }),
  z.object({ type: z.literal("citations"), citations: z.array(CitationSchema) }),
  z.object({ type: z.literal("suggestions"), suggestions: z.array(ActionSuggestionSchema) }),
  z.object({ type: z.literal("done") }),
]);

export type ActionSuggestion = z.infer<typeof ActionSuggestionSchema>;
export type Citation = z.infer<typeof CitationSchema>;
export type Resolution = z.infer<typeof ResolutionSchema>;
export type StreamEvent = z.infer<typeof StreamEventSchema>;
export type TicketId = z.infer<typeof TicketIdSchema>;
