import type { TicketId } from "./schemas";

export type Ticket = {
  id: TicketId;
  customer: string;
  initials: string;
  subject: string;
  preview: string;
  age: string;
  priority: "urgent" | "high" | "normal";
  channel: "email" | "chat";
  account: string;
  tone: "frustrated" | "neutral" | "calm";
};

export const tickets: Ticket[] = [
  {
    id: "T-1842",
    customer: "Maya Chen",
    initials: "MC",
    subject: "Duplicate annual invoice",
    preview: "We were charged twice after changing our billing owner.",
    age: "7m",
    priority: "urgent",
    channel: "email",
    account: "Northstar Labs · Enterprise",
    tone: "frustrated",
  },
  {
    id: "T-1841",
    customer: "Luis Ortega",
    initials: "LO",
    subject: "Project role cannot export",
    preview: "Our analyst role lost access to CSV export this morning.",
    age: "18m",
    priority: "high",
    channel: "chat",
    account: "Morrow Health · Scale",
    tone: "neutral",
  },
  {
    id: "T-1839",
    customer: "Ari Bell",
    initials: "AB",
    subject: "EU export is stuck",
    preview: "The compliance export has been processing for 42 minutes.",
    age: "31m",
    priority: "high",
    channel: "email",
    account: "Signal House · Enterprise",
    tone: "frustrated",
  },
  {
    id: "T-1836",
    customer: "Noor Patel",
    initials: "NP",
    subject: "Update workspace name",
    preview: "Can an admin rename the workspace without breaking links?",
    age: "46m",
    priority: "normal",
    channel: "chat",
    account: "Birch & Co · Team",
    tone: "calm",
  },
];

export const evalRows = [
  { case: "Billing duplicate", grounded: "100%", citation: "2/2", latency: "41 ms", status: "pass" },
  { case: "Role permission", grounded: "97%", citation: "2/2", latency: "35 ms", status: "pass" },
  { case: "Export timeout", grounded: "95%", citation: "2/2", latency: "46 ms", status: "pass" },
  { case: "Rename workspace", grounded: "95%", citation: "1/1", latency: "29 ms", status: "pass" },
] as const;
