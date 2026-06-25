import type { EmailClassification } from "../models/EmailMessage.js";

export class EmailTrackingAgent {
  classify(subject: string, body: string): EmailClassification {
    const text = `${subject} ${body}`.toLowerCase();
    // TODO: Add real Gmail OAuth ingestion and provider-specific email metadata handling.
    if (text.includes("confirmed") || text.includes("received your application")) return "confirmation";
    if (text.includes("recruiter") || text.includes("talent partner")) return "recruiter_reply";
    if (text.includes("interview")) return "interview";
    if (text.includes("assessment") || text.includes("coding challenge")) return "assessment";
    if (text.includes("unfortunately") || text.includes("not move forward")) return "rejection";
    if (text.includes("offer")) return "offer";
    return "unknown";
  }
}
