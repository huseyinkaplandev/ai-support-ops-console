"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ReliabilityDashboard } from "./reliability-dashboard";
import { tickets } from "../lib/demo-data";
import {
  StreamEventSchema,
  type ActionSuggestion,
  type Citation,
  type TicketId,
} from "../lib/schemas";

type RunStatus = "idle" | "streaming" | "complete" | "error";
type View = "desk" | "reliability";

function MarkIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 42 42" className="mark-icon">
      <path d="M4 4h34v34H4z" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M10 30V12h10.5c5.2 0 8.5 2.8 8.5 7.3 0 3.1-1.7 5.5-4.8 6.6L31 30h-7l-5.8-3.7H16V30h-6Zm6-9h4.1c1.9 0 3-1 3-2.6s-1.1-2.5-3-2.5H16V21Z" fill="currentColor" />
    </svg>
  );
}

function ArrowIcon() {
  return <svg aria-hidden="true" viewBox="0 0 16 16"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>;
}

function RiskBars({ risk }: { risk: ActionSuggestion["risk"] }) {
  const level = risk === "low" ? 1 : risk === "medium" ? 2 : 3;
  return <span className={`risk-bars risk-${risk}`} aria-label={`${risk} risk`}>{[1, 2, 3].map((bar) => <i key={bar} data-active={bar <= level} />)}</span>;
}

export function SupportOpsConsole() {
  const [view, setView] = useState<View>("desk");
  const [selectedTicketId, setSelectedTicketId] = useState<TicketId>("T-1842");
  const [status, setStatus] = useState<RunStatus>("idle");
  const [answer, setAnswer] = useState("");
  const [citations, setCitations] = useState<Citation[]>([]);
  const [suggestions, setSuggestions] = useState<ActionSuggestion[]>([]);
  const [metrics, setMetrics] = useState<{ confidence: number; groundedness: number; retrievalMs: number } | null>(null);
  const [approved, setApproved] = useState<Set<string>>(new Set());
  const [pendingApproval, setPendingApproval] = useState<ActionSuggestion | null>(null);
  const [faultMode, setFaultMode] = useState(false);
  const [audit, setAudit] = useState<string[]>([]);
  const hydrated = useSyncExternalStore(() => () => undefined, () => true, () => false);
  const approvalDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = approvalDialogRef.current;
    if (pendingApproval && dialog && !dialog.open) dialog.showModal();
    if (!pendingApproval && dialog?.open) dialog.close();
  }, [pendingApproval]);

  const selectedTicket = useMemo(
    () => tickets.find((ticket) => ticket.id === selectedTicketId) ?? tickets[0]!,
    [selectedTicketId],
  );

  const resetDraft = useCallback(() => {
    setStatus("idle");
    setAnswer("");
    setCitations([]);
    setSuggestions([]);
    setMetrics(null);
    setApproved(new Set());
    setPendingApproval(null);
  }, []);

  const selectTicket = (ticketId: TicketId) => {
    setSelectedTicketId(ticketId);
    resetDraft();
  };

  const runDraft = useCallback(async (mode: "none" | "transport" = faultMode ? "transport" : "none") => {
    setStatus("streaming");
    setAnswer("");
    setCitations([]);
    setSuggestions([]);
    setMetrics(null);
    setPendingApproval(null);

    try {
      const response = await fetch("/api/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId: selectedTicketId, faultMode: mode }),
      });

      if (!response.ok || !response.body) {
        throw new Error(`Draft stream unavailable (${response.status})`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line) continue;
          const event = StreamEventSchema.parse(JSON.parse(line));
          if (event.type === "meta") setMetrics(event);
          if (event.type === "text-delta") setAnswer((current) => current + event.delta);
          if (event.type === "citations") setCitations(event.citations);
          if (event.type === "suggestions") setSuggestions(event.suggestions);
          if (event.type === "done") setStatus("complete");
        }
      }
    } catch {
      setStatus("error");
    }
  }, [faultMode, selectedTicketId]);

  const retryDraft = () => {
    setFaultMode(false);
    void runDraft("none");
  };

  const requestApproval = (suggestion: ActionSuggestion) => {
    if (suggestion.risk === "high") {
      setPendingApproval(suggestion);
      return;
    }
    approveAction(suggestion);
  };

  const approveAction = (suggestion: ActionSuggestion) => {
    setApproved((current) => new Set(current).add(suggestion.id));
    setAudit((current) => [`${suggestion.type.toUpperCase()} approved · ${suggestion.label}`, ...current].slice(0, 4));
    setPendingApproval(null);
  };

  return (
    <>
      <a href="#main-content" className="skip-link">Skip to workspace</a>
      <header className="topbar">
        <a href="#main-content" className="brand" aria-label="Relay Desk home">
          <MarkIcon />
          <span><strong>RELAY</strong><small>support operations</small></span>
        </a>
        <nav className="view-switch" aria-label="Primary navigation">
          <button aria-current={view === "desk" ? "page" : undefined} onClick={() => setView("desk")}>Ops desk</button>
          <button aria-current={view === "reliability" ? "page" : undefined} onClick={() => setView("reliability")}>Reliability</button>
        </nav>
        <div className="system-status">
          <span className="status-light" />
          <span>Deterministic provider</span>
          <strong>ONLINE</strong>
        </div>
      </header>

      <main id="main-content">
        {view === "reliability" ? (
          <ReliabilityDashboard />
        ) : (
          <div className="workspace">
            <aside className="queue-panel" aria-labelledby="queue-title">
              <div className="panel-heading">
                <div><span className="eyebrow">Live queue</span><h1 id="queue-title">Priority inbox</h1></div>
                <span className="count-badge">04</span>
              </div>
              <div className="queue-tabs" role="tablist" aria-label="Queue filters">
                <button role="tab" aria-selected="true">Open <span>4</span></button>
                <button role="tab" aria-selected="false">Waiting <span>7</span></button>
              </div>
              <div className="ticket-list" aria-label="Support tickets">
                {tickets.map((ticket, index) => (
                  <button
                    className="ticket-card"
                    data-selected={ticket.id === selectedTicketId}
                    key={ticket.id}
                    onClick={() => selectTicket(ticket.id)}
                    aria-pressed={ticket.id === selectedTicketId}
                  >
                    <span className="ticket-line"><span>{ticket.id}</span><span>{ticket.age}</span></span>
                    <strong>{ticket.subject}</strong>
                    <p>{ticket.preview}</p>
                    <span className="ticket-meta"><i className={`priority-dot priority-${ticket.priority}`} />{ticket.customer}<b>{String(index + 1).padStart(2, "0")}</b></span>
                  </button>
                ))}
              </div>
              <div className="queue-foot"><span>Median first response</span><strong>08:42</strong></div>
            </aside>

            <section className="case-panel" aria-labelledby="case-title">
              <div className="case-header">
                <div className="customer-mark" aria-hidden="true">{selectedTicket.initials}</div>
                <div>
                  <span className="eyebrow">{selectedTicket.id} · {selectedTicket.channel}</span>
                  <h2 id="case-title">{selectedTicket.subject}</h2>
                  <p>{selectedTicket.customer} · {selectedTicket.account}</p>
                </div>
                <span className={`priority-label priority-${selectedTicket.priority}`}>{selectedTicket.priority}</span>
              </div>

              <article className="customer-message">
                <div className="message-rule"><span>Customer message</span><time>14:06 TRT</time></div>
                <p>“{selectedTicket.preview} Could you confirm what happens next and whether I need to do anything?”</p>
              </article>

              <section className="draft-station" aria-labelledby="draft-title">
                <div className="draft-heading">
                  <div>
                    <span className="eyebrow">Grounded resolution</span>
                    <h3 id="draft-title">Answer workspace</h3>
                  </div>
                  {metrics && <span className="confidence-chip">{Math.round(metrics.confidence * 100)}% confidence</span>}
                </div>

                {status === "idle" && (
                  <div className="empty-draft">
                    <span className="signal-glyph" aria-hidden="true">✦</span>
                    <h4>Ready to resolve</h4>
                    <p>Retrieve the seeded policy set and draft a cited response. No customer data leaves this browser.</p>
                    <button className="primary-action" disabled={!hydrated} onClick={() => void runDraft()}>
                      Draft cited answer <ArrowIcon />
                    </button>
                  </div>
                )}

                {status === "error" && (
                  <div className="error-state" role="alert">
                    <span>STREAM / 503</span>
                    <h4>The draft line went quiet.</h4>
                    <p>The synthetic fault was contained. No action was executed and the ticket state is unchanged.</p>
                    <button className="primary-action" onClick={retryDraft}>Retry on healthy route <ArrowIcon /></button>
                  </div>
                )}

                {(status === "streaming" || status === "complete") && (
                  <div className="answer-block" aria-live="polite" aria-busy={status === "streaming"}>
                    <div className="answer-copy">
                      <span className="assistant-label"><i /> Relay draft</span>
                      <p>{answer}<span className="stream-caret" data-active={status === "streaming"} /></p>
                    </div>
                    {citations.length > 0 && (
                      <div className="citation-list" aria-label="Sources used">
                        {citations.map((citation) => (
                          <details key={citation.id}>
                            <summary><span>[{citation.id}]</span>{citation.title}<small>{citation.section}</small></summary>
                            <p>{citation.excerpt}</p>
                          </details>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </section>

              <div className="case-footer">
                <button className="fault-toggle" aria-pressed={faultMode} disabled={!hydrated} onClick={() => setFaultMode((current) => !current)}>
                  <span className="toggle-track"><i /></span> Fault drill
                </button>
                <span>Synthetic workspace · all actions are simulated</span>
              </div>
            </section>

            <aside className="action-panel" aria-labelledby="actions-title">
              <div className="panel-heading compact">
                <div><span className="eyebrow">Control plane</span><h2 id="actions-title">Suggested actions</h2></div>
                <span className="action-total">{suggestions.length.toString().padStart(2, "0")}</span>
              </div>

              {suggestions.length === 0 ? (
                <div className="action-empty"><span>—</span><p>Actions appear after evidence is retrieved.</p></div>
              ) : (
                <div className="action-stack">
                  {suggestions.map((suggestion) => {
                    const isApproved = approved.has(suggestion.id);
                    return (
                      <article className="action-card" data-risk={suggestion.risk} key={suggestion.id}>
                        <div className="action-type"><span>{suggestion.type}</span><RiskBars risk={suggestion.risk} /></div>
                        <h3>{suggestion.label}</h3>
                        <p>{suggestion.reason}</p>
                        <button disabled={isApproved} onClick={() => requestApproval(suggestion)}>
                          {isApproved ? "Approved · simulated" : suggestion.risk === "high" ? "Review gate" : "Approve action"}
                          {!isApproved && <ArrowIcon />}
                        </button>
                      </article>
                    );
                  })}
                </div>
              )}

              {pendingApproval && (
                <dialog
                  className="approval-gate"
                  ref={approvalDialogRef}
                  aria-labelledby="gate-title"
                  aria-describedby="gate-description"
                  onCancel={() => setPendingApproval(null)}
                >
                  <span className="gate-kicker">Human authority required</span>
                  <h3 id="gate-title">Confirm {pendingApproval.type}</h3>
                  <p id="gate-description">This high-risk workflow is simulated. Approval writes only to the local audit trail.</p>
                  <code>{JSON.stringify(pendingApproval.payload)}</code>
                  <div><button onClick={() => setPendingApproval(null)}>Cancel</button><button onClick={() => approveAction(pendingApproval)}>Confirm simulation</button></div>
                </dialog>
              )}

              <section className="audit-strip" aria-labelledby="audit-title">
                <div className="section-label"><span id="audit-title">Audit trail</span><span>local</span></div>
                {audit.length === 0 ? <p>No actions recorded.</p> : <ol>{audit.map((entry, index) => <li key={`${entry}-${index}`}>{entry}</li>)}</ol>}
              </section>

              {metrics && (
                <div className="mini-metrics" aria-label="Current answer metrics">
                  <div><span>Grounded</span><strong>{Math.round(metrics.groundedness * 100)}%</strong></div>
                  <div><span>Retrieve</span><strong>{metrics.retrievalMs}ms</strong></div>
                </div>
              )}
            </aside>
          </div>
        )}
      </main>
      <footer className="site-footer"><span>RELAY DESK / DEMO BUILD 01</span><span>AI SDK 6 · NEXT 16 · NO SECRETS</span></footer>
    </>
  );
}
