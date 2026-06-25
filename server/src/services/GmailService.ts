import { google, gmail_v1 } from "googleapis";
import jwt from "jsonwebtoken";
import { Types } from "mongoose";
import { EmailTrackingAgent } from "../agents/EmailTrackingAgent.js";
import { env } from "../config/env.js";
import { Application, type ApplicationStatus, type IApplication } from "../models/Application.js";
import { ApplicationEvent } from "../models/ApplicationEvent.js";
import { EmailMessage, type EmailClassification } from "../models/EmailMessage.js";
import { GmailConnection } from "../models/GmailConnection.js";
import type { IJob } from "../models/Job.js";

const GMAIL_SCOPES = ["https://www.googleapis.com/auth/gmail.readonly"];
const SEARCH_QUERY =
  'newer_than:60d (application OR applied OR interview OR assessment OR recruiter OR "talent acquisition" OR unfortunately OR offer OR "next step")';

type PopulatedApplication = IApplication & {
  _id: Types.ObjectId;
  job: IJob & { _id: Types.ObjectId };
};

interface ParsedGmailMessage {
  gmailMessageId: string;
  threadId?: string;
  from: string;
  subject: string;
  body: string;
  snippet?: string;
  receivedAt?: Date;
}

export class GmailService {
  private classifier = new EmailTrackingAgent();

  getAuthUrl(userId: Types.ObjectId) {
    const oauth = this.createOAuthClient();
    const state = jwt.sign({ userId: userId.toString(), purpose: "gmail_oauth" }, env.jwtSecret, { expiresIn: "10m" });

    return oauth.generateAuthUrl({
      access_type: "offline",
      prompt: "consent",
      scope: GMAIL_SCOPES,
      state
    });
  }

  async handleCallback(code: string, state: string) {
    const payload = jwt.verify(state, env.jwtSecret) as { userId: string; purpose: string };
    if (payload.purpose !== "gmail_oauth") throw new Error("Invalid Gmail OAuth state.");

    const oauth = this.createOAuthClient();
    const { tokens } = await oauth.getToken(code);
    if (!tokens.access_token || !tokens.refresh_token) {
      throw new Error("Google did not return the tokens needed for offline Gmail scanning.");
    }

    oauth.setCredentials(tokens);
    const gmail = google.gmail({ version: "v1", auth: oauth });
    const profile = await gmail.users.getProfile({ userId: "me" });

    const connection = await GmailConnection.findOneAndUpdate(
      { user: new Types.ObjectId(payload.userId) },
      {
        user: new Types.ObjectId(payload.userId),
        googleEmail: profile.data.emailAddress ?? "unknown@gmail.com",
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        scope: tokens.scope ?? GMAIL_SCOPES.join(" "),
        expiryDate: tokens.expiry_date,
        lastHistoryId: profile.data.historyId,
        enabled: true
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    return connection;
  }

  async getStatus(userId: Types.ObjectId) {
    const connection = await GmailConnection.findOne({ user: userId }).select("-accessToken -refreshToken").lean();
    return {
      connected: Boolean(connection?.enabled),
      connection
    };
  }

  async disconnect(userId: Types.ObjectId) {
    await GmailConnection.findOneAndUpdate({ user: userId }, { enabled: false });
  }

  async scanUser(userId: Types.ObjectId) {
    const connection = await GmailConnection.findOne({ user: userId, enabled: true }).select("+accessToken +refreshToken");
    if (!connection) return { scanned: 0, stored: 0, updated: 0, message: "No enabled Gmail connection." };

    const gmail = google.gmail({ version: "v1", auth: this.createAuthorizedClient(connection) });
    const messages = await this.listMessages(gmail);
    let stored = 0;
    let updated = 0;

    for (const messageRef of messages) {
      if (!messageRef.id) continue;
      const alreadySeen = await EmailMessage.exists({ user: userId, gmailMessageId: messageRef.id });
      if (alreadySeen) continue;

      const message = await gmail.users.messages.get({
        userId: "me",
        id: messageRef.id,
        format: "full"
      });
      const parsed = parseGmailMessage(message.data);
      const classification = this.classifier.classify(parsed.subject, parsed.body);
      const application = await this.matchApplication(userId, parsed);

      const email = await EmailMessage.create({
        user: userId,
        application: application?._id,
        gmailMessageId: parsed.gmailMessageId,
        threadId: parsed.threadId,
        from: parsed.from,
        subject: parsed.subject,
        body: parsed.body,
        classification,
        receivedAt: parsed.receivedAt,
        snippet: parsed.snippet
      });
      stored += 1;

      if (application) {
        const changed = await this.applyStatusUpdate(application, classification, email._id);
        if (changed) updated += 1;
      }
    }

    connection.lastScannedAt = new Date();
    await connection.save();

    return { scanned: messages.length, stored, updated, message: "Gmail scan complete." };
  }

  async scanAllEnabled() {
    const connections = await GmailConnection.find({ enabled: true }).select("user");
    let scanned = 0;
    let stored = 0;
    let updated = 0;

    for (const connection of connections) {
      const result = await this.scanUser(connection.user);
      scanned += result.scanned;
      stored += result.stored;
      updated += result.updated;
    }

    return { scanned, stored, updated };
  }

  private createOAuthClient() {
    if (!env.googleClientId || !env.googleClientSecret) {
      throw new Error("GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET must be configured before connecting Gmail.");
    }

    return new google.auth.OAuth2(env.googleClientId, env.googleClientSecret, env.googleRedirectUri);
  }

  private createAuthorizedClient(connection: { accessToken: string; refreshToken: string; expiryDate?: number }) {
    const oauth = this.createOAuthClient();
    oauth.setCredentials({
      access_token: connection.accessToken,
      refresh_token: connection.refreshToken,
      expiry_date: connection.expiryDate
    });
    return oauth;
  }

  private async listMessages(gmail: gmail_v1.Gmail) {
    const results: gmail_v1.Schema$Message[] = [];
    let pageToken: string | undefined;

    do {
      const response = await gmail.users.messages.list({
        userId: "me",
        q: SEARCH_QUERY,
        maxResults: 25,
        pageToken
      });
      results.push(...(response.data.messages ?? []));
      pageToken = response.data.nextPageToken ?? undefined;
    } while (pageToken && results.length < 100);

    return results;
  }

  private async matchApplication(userId: Types.ObjectId, email: ParsedGmailMessage) {
    const applications = (await Application.find({ user: userId })
      .populate("job")
      .sort({ updatedAt: -1 })
      .limit(100)) as unknown as PopulatedApplication[];
    const text = `${email.from} ${email.subject} ${email.body}`.toLowerCase();

    let best: { application: PopulatedApplication; score: number } | undefined;

    for (const application of applications) {
      if (!application.job) continue;
      let score = 0;
      const company = application.job.company.toLowerCase();
      const titleWords = application.job.title
        .toLowerCase()
        .split(/[^a-z0-9åäö]+/i)
        .filter((word) => word.length >= 4);
      const host = safeHostname(application.job.sourceUrl);

      if (company && text.includes(company)) score += 55;
      if (host && text.includes(host.replace(/^www\./, ""))) score += 20;
      score += Math.min(30, titleWords.filter((word) => text.includes(word)).length * 10);

      if (!best || score > best.score) best = { application, score };
    }

    return best && best.score >= 55 ? best.application : undefined;
  }

  private async applyStatusUpdate(
    application: PopulatedApplication,
    classification: EmailClassification,
    emailMessageId: Types.ObjectId
  ) {
    const nextStatus = statusForClassification(classification);
    if (!nextStatus || application.status === nextStatus) {
      await ApplicationEvent.create({
        user: application.user,
        application: application._id,
        job: application.job._id,
        type: `email_${classification}`,
        message: `Gmail classified an email as ${classification}. No automatic status change was applied.`,
        metadata: { emailMessage: emailMessageId }
      });
      return false;
    }

    if (isTerminal(application.status) && application.status !== nextStatus) return false;

    await Application.findByIdAndUpdate(application._id, { status: nextStatus });
    await ApplicationEvent.create({
      user: application.user,
      application: application._id,
      job: application.job._id,
      type: `email_status_${nextStatus}`,
      message: `Gmail classified an email as ${classification}; application status updated to ${nextStatus}.`,
      metadata: { emailMessage: emailMessageId, previousStatus: application.status }
    });
    return true;
  }
}

function parseGmailMessage(message: gmail_v1.Schema$Message): ParsedGmailMessage {
  const headers = message.payload?.headers ?? [];
  const subject = header(headers, "Subject") || "(no subject)";
  const from = header(headers, "From") || "(unknown sender)";
  const date = header(headers, "Date");
  const body = extractBody(message.payload) || message.snippet || "";

  return {
    gmailMessageId: message.id ?? "",
    threadId: message.threadId ?? undefined,
    from,
    subject,
    body,
    snippet: message.snippet ?? undefined,
    receivedAt: date ? new Date(date) : undefined
  };
}

function header(headers: gmail_v1.Schema$MessagePartHeader[], name: string) {
  return headers.find((entry) => entry.name?.toLowerCase() === name.toLowerCase())?.value;
}

function extractBody(part?: gmail_v1.Schema$MessagePart): string {
  if (!part) return "";

  if (part.body?.data && (part.mimeType === "text/plain" || part.mimeType === "text/html")) {
    return decodeBase64Url(part.body.data).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  }

  return (part.parts ?? []).map(extractBody).filter(Boolean).join("\n").trim();
}

function decodeBase64Url(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  return Buffer.from(normalized, "base64").toString("utf8");
}

function statusForClassification(classification: EmailClassification): ApplicationStatus | undefined {
  const map: Partial<Record<EmailClassification, ApplicationStatus>> = {
    confirmation: "confirmation_received",
    interview: "interview",
    assessment: "assessment",
    rejection: "rejected",
    offer: "offer"
  };
  return map[classification];
}

function isTerminal(status: ApplicationStatus) {
  return ["rejected", "offer"].includes(status);
}

function safeHostname(url: string) {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return "";
  }
}
