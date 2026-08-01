import { simulateReadableStream } from "ai";
import { NextResponse } from "next/server";
import { chunkAnswer, resolveTicket } from "@/features/support-ops/lib/deterministic-engine";
import { ResponseRequestSchema, type StreamEvent } from "@/features/support-ops/lib/schemas";
import { logEvent } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = ResponseRequestSchema.safeParse(body);

  if (!parsed.success) {
    logEvent("warn", "resolution_request_rejected", { reason: "invalid_request" });
    return NextResponse.json(
      { error: "Invalid request", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  if (parsed.data.faultMode === "transport") {
    logEvent("warn", "synthetic_fault_injected", { ticketId: parsed.data.ticketId });
    return NextResponse.json(
      { error: "Synthetic transport fault", retryable: true },
      { status: 503, headers: { "Retry-After": "1" } },
    );
  }

  const resolution = resolveTicket(parsed.data.ticketId);
  logEvent("info", "resolution_stream_started", {
    ticketId: parsed.data.ticketId,
    citationCount: resolution.citations.length,
    suggestionCount: resolution.suggestions.length,
  });
  const events: StreamEvent[] = [
    {
      type: "meta",
      confidence: resolution.confidence,
      groundedness: resolution.groundedness,
      retrievalMs: resolution.retrievalMs,
    },
    ...chunkAnswer(resolution.answer).map((delta): StreamEvent => ({ type: "text-delta", delta })),
    { type: "citations", citations: resolution.citations },
    { type: "suggestions", suggestions: resolution.suggestions },
    { type: "done" },
  ];

  const eventStream = simulateReadableStream({
    chunks: events,
    initialDelayInMs: 90,
    chunkDelayInMs: 24,
  });
  const encoder = new TextEncoder();
  const stream = eventStream.pipeThrough(
    new TransformStream<StreamEvent, Uint8Array>({
      transform(event, controller) {
        controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      },
    }),
  );

  return new Response(stream, {
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "X-Demo-Provider": "deterministic-ai-sdk-stream",
    },
  });
}
