import { ResolutionSchema, type Resolution, type TicketId } from "./schemas";

const resolutions: Record<TicketId, Resolution> = {
  "T-1842": {
    answer:
      "Hi Maya — I found two settled invoices tied to the same annual renewal window. Our billing policy requires a finance review before a duplicate charge can be reversed [KB-12]. I’ve prepared the case with both invoice IDs and your billing-owner change for review. Finance responds within one business day; if the charge is confirmed as duplicate, the refund returns to the original payment method in 5–10 business days [POL-04].",
    citations: [
      {
        id: "KB-12",
        title: "Duplicate charge triage",
        section: "Evidence required",
        excerpt: "Attach both settled invoice IDs and any account-owner change recorded in the renewal window.",
      },
      {
        id: "POL-04",
        title: "Refund operations policy",
        section: "Processing times",
        excerpt: "Confirmed duplicate payments return to the original method within 5–10 business days.",
      },
    ],
    suggestions: [
      {
        id: "tag-billing",
        type: "tag",
        label: "Add billing · duplicate",
        reason: "Two settled invoices share one renewal window.",
        risk: "low",
        requiresApproval: true,
        payload: { tag: "billing:duplicate" },
      },
      {
        id: "assign-finops",
        type: "assign",
        label: "Assign to FinOps",
        reason: "A reversal needs finance ownership.",
        risk: "medium",
        requiresApproval: true,
        payload: { team: "finops", sla: "1_business_day" },
      },
      {
        id: "escalate-refund",
        type: "escalate",
        label: "Open refund review",
        reason: "Money movement cannot execute in guest mode.",
        risk: "high",
        requiresApproval: true,
        payload: { workflow: "refund-review", amount: "manual-verification" },
      },
    ],
    confidence: 0.98,
    groundedness: 1,
    retrievalMs: 41,
  },
  "T-1841": {
    answer:
      "Hi Luis — CSV export is limited to Admin and Editor roles; Analysts can view dashboards but cannot export workspace data [RBAC-02]. An Admin can restore access by changing the member role under Settings → People, or can create the export on the analyst’s behalf [KB-31]. No data or saved views are affected by the role change.",
    citations: [
      { id: "RBAC-02", title: "Workspace role matrix", section: "Data export", excerpt: "CSV export is available to Admin and Editor roles." },
      { id: "KB-31", title: "Manage workspace members", section: "Change a role", excerpt: "Admins can update member roles from Settings → People." },
    ],
    suggestions: [
      { id: "tag-access", type: "tag", label: "Add access · roles", reason: "The issue maps to role permissions.", risk: "low", requiresApproval: true, payload: { tag: "access:roles" } },
      { id: "assign-success", type: "assign", label: "Assign to Customer Success", reason: "The account may need a permissions review.", risk: "medium", requiresApproval: true, payload: { team: "customer-success" } },
    ],
    confidence: 0.96,
    groundedness: 0.97,
    retrievalMs: 35,
  },
  "T-1839": {
    answer:
      "Hi Ari — EU compliance exports can take up to 60 minutes when the regional queue is under load [OPS-08]. Your export is still active at 42 minutes, so restarting it now would place a duplicate job in the queue. If it has not completed after 60 minutes, support should capture the job ID and escalate it to Data Operations [RUN-17].",
    citations: [
      { id: "OPS-08", title: "Regional export service", section: "Expected duration", excerpt: "Large EU exports may run for up to 60 minutes during peak queue load." },
      { id: "RUN-17", title: "Export recovery runbook", section: "Escalation threshold", excerpt: "Escalate active jobs only after 60 minutes; include region and job ID." },
    ],
    suggestions: [
      { id: "tag-export", type: "tag", label: "Add export · delayed", reason: "The active job exceeds the normal duration.", risk: "low", requiresApproval: true, payload: { tag: "export:delayed" } },
      { id: "escalate-dataops", type: "escalate", label: "Schedule DataOps escalation", reason: "Escalation should unlock only at the 60-minute threshold.", risk: "high", requiresApproval: true, payload: { workflow: "dataops-export", unlockAt: "60_minutes" } },
    ],
    confidence: 0.94,
    groundedness: 0.95,
    retrievalMs: 46,
  },
  "T-1836": {
    answer:
      "Hi Noor — an Admin can rename the workspace under Settings → General [KB-06]. Existing project links keep working because they use stable workspace and project IDs rather than the display name. The new name appears in navigation and notifications immediately.",
    citations: [
      { id: "KB-06", title: "Workspace settings", section: "Rename a workspace", excerpt: "Workspace display names may change without modifying stable workspace or project IDs." },
    ],
    suggestions: [
      { id: "tag-settings", type: "tag", label: "Add workspace · settings", reason: "This is an administrative settings request.", risk: "low", requiresApproval: true, payload: { tag: "workspace:settings" } },
    ],
    confidence: 0.97,
    groundedness: 0.95,
    retrievalMs: 29,
  },
};

export function resolveTicket(ticketId: TicketId): Resolution {
  return ResolutionSchema.parse(resolutions[ticketId]);
}

export function chunkAnswer(answer: string, wordsPerChunk = 4): string[] {
  const words = answer.split(" ");
  const chunks: string[] = [];

  for (let index = 0; index < words.length; index += wordsPerChunk) {
    const segment = words.slice(index, index + wordsPerChunk).join(" ");
    chunks.push(`${index === 0 ? "" : " "}${segment}`);
  }

  return chunks;
}
