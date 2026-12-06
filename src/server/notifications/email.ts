import { logServerError } from "@/lib/logger";

export interface SendEmailInput {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
}

export interface SendEmailResult {
  delivered: boolean;
  provider: "resend" | "dev-log";
  id?: string;
  error?: string;
}

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const DEFAULT_FROM_EMAIL = "Rapora <onboarding@resend.dev>";

const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char] ?? char);
}

function parseResendResponse(payload: unknown): { id?: string; message?: string } {
  if (typeof payload !== "object" || payload === null) {
    return {};
  }

  const record = payload as Record<string, unknown>;
  return {
    id: typeof record.id === "string" ? record.id : undefined,
    message: typeof record.message === "string" ? record.message : undefined,
  };
}

export async function sendEmailWithResend(
  input: SendEmailInput
): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const rawFrom = process.env.RESEND_FROM_EMAIL?.trim();
  const from = rawFrom && rawFrom.length > 0 ? rawFrom : DEFAULT_FROM_EMAIL;
  const recipients = Array.isArray(input.to) ? input.to : [input.to];

  if (!apiKey) {
    if (process.env.NODE_ENV !== "production") {
      const preview = input.text ?? "(lihat konten HTML)";
      process.stdout.write(
        `[rapora-v2:email:dev-log] To=${recipients.join(",")} | Subject=${input.subject} | ${preview}\n`
      );
      return {
        delivered: false,
        provider: "dev-log",
        error: "RESEND_API_KEY belum dikonfigurasi.",
      };
    }

    logServerError("email.resend", "RESEND_API_KEY belum dikonfigurasi");
    return {
      delivered: false,
      provider: "resend",
      error: "RESEND_API_KEY belum dikonfigurasi.",
    };
  }

  try {
    const response = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: recipients,
        subject: input.subject,
        html: input.html,
        ...(input.text ? { text: input.text } : {}),
      }),
      signal: AbortSignal.timeout(8_000),
    });

    const parsed = parseResendResponse((await response.json()) as unknown);

    if (!response.ok) {
      const errorMsg = parsed.message ?? `Resend HTTP ${response.status}`;
      logServerError("email.resend", errorMsg);
      return { delivered: false, provider: "resend", error: errorMsg };
    }

    return {
      delivered: true,
      provider: "resend",
      id: parsed.id,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logServerError("email.resend", error);
    return { delivered: false, provider: "resend", error: message };
  }
}

export async function sendPasswordResetEmail(args: {
  to: string;
  name?: string | null;
  resetUrl: string;
}): Promise<SendEmailResult> {
  const trimmedName = args.name?.trim();
  const displayName =
    trimmedName && trimmedName.length > 0 ? trimmedName : "Pengguna Rapora";
  const safeName = escapeHtml(displayName);
  const safeUrl = escapeHtml(args.resetUrl);

  const html = [
    '<div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#0f172a;line-height:1.6;">',
    '<p style="font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#64748b;margin:0 0 8px;">Portal Akademik Rapora</p>',
    '<h2 style="font-size:20px;margin:0 0 12px;color:#0f172a;">Reset Kata Sandi</h2>',
    `<p style="font-size:14px;margin:0 0 16px;">Halo ${safeName}, kami menerima permintaan untuk mengatur ulang kata sandi akun Rapora Anda.</p>`,
    `<p style="margin:0 0 20px;"><a href="${safeUrl}" style="display:inline-block;padding:10px 18px;border-radius:8px;background:#1e3a8a;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;">Buat Kata Sandi Baru</a></p>`,
    '<p style="font-size:12px;color:#64748b;margin:0 0 8px;">Tautan ini berlaku selama 1 jam. Jika Anda tidak meminta reset kata sandi, abaikan email ini.</p>',
    `<p style="font-size:11px;color:#94a3b8;word-break:break-all;margin:0;">${safeUrl}</p>`,
    "</div>",
  ].join("");

  const text = [
    `Halo ${displayName},`,
    "Gunakan tautan berikut untuk mengatur ulang kata sandi akun Rapora Anda (berlaku 1 jam):",
    args.resetUrl,
  ].join("\n");

  return sendEmailWithResend({
    to: args.to,
    subject: "Reset Kata Sandi — Rapora",
    html,
    text,
  });
}
