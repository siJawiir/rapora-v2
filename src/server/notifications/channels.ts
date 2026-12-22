export interface NotificationPayload {
  recipientPhone?: string | null;
  recipientEmail?: string | null;
  title: string;
  body: string;
  link?: string;
}

export interface NotificationResult {
  channel: "IN_APP" | "WA_LINK" | "WAHA" | "WA_CLOUD" | "EMAIL";
  delivered: boolean;
  actionUrl?: string;
  error?: string;
}

/**
 * Normalisasi nomor HP Indonesia ke format internasional 628xxx.
 */
export function normalizeIndonesianPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

/**
 * 100% gratis & bebas risiko banned: membuat link Click-to-Chat WhatsApp (wa.me)
 * yang dapat langsung diklik admin/wali kelas untuk mengirim undangan atau info rapor.
 */
export function buildWhatsAppShareLink(phone: string, message: string): string {
  const normalized = normalizeIndonesianPhone(phone);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

/**
 * Membuat tautan siaran WhatsApp (tanpa nomor tujuan) agar guru/admin dapat
 * langsung meneruskan pengumuman ke grup kelas atau wali murid.
 */
export function buildWhatsAppBroadcastLink(
  title: string,
  body: string,
  schoolName?: string
): string {
  const header = schoolName ? `*${title}*\n_${schoolName}_` : `*${title}*`;
  const text = `${header}\n\n${body}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

/**
 * Adapter WhatsApp yang fleksibel:
 * - "link" (default, 100% gratis): menghasilkan link wa.me
 * - "waha" (open-source gratis, self-hosted): kirim lewat REST API WAHA
 * - "cloud_api" (resmi Meta, 1.000 service msg/bulan gratis): kirim lewat Graph API
 */
export async function sendWhatsAppMessage(
  payload: NotificationPayload
): Promise<NotificationResult> {
  if (!payload.recipientPhone) {
    return { channel: "WA_LINK", delivered: false, error: "Nomor HP kosong" };
  }

  const provider = process.env.WA_PROVIDER ?? "link";
  const text = payload.link
    ? `*${payload.title}*\n\n${payload.body}\n\n${payload.link}`
    : `*${payload.title}*\n\n${payload.body}`;

  if (provider === "waha" && process.env.WAHA_API_URL) {
    const normalized = normalizeIndonesianPhone(payload.recipientPhone);
    const res = await fetch(
      `${process.env.WAHA_API_URL.replace(/\/$/, "")}/api/sendText`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(process.env.WAHA_API_KEY
            ? { "X-Api-Key": process.env.WAHA_API_KEY }
            : {}),
        },
        body: JSON.stringify({
          chatId: `${normalized}@c.us`,
          text,
          session: "default",
        }),
      }
    );
    return {
      channel: "WAHA",
      delivered: res.ok,
      error: res.ok ? undefined : `WAHA error ${res.status}`,
    };
  }

  if (
    provider === "cloud_api" &&
    process.env.WA_CLOUD_TOKEN &&
    process.env.WA_CLOUD_PHONE_ID
  ) {
    const normalized = normalizeIndonesianPhone(payload.recipientPhone);
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${process.env.WA_CLOUD_PHONE_ID}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.WA_CLOUD_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: normalized,
          type: "text",
          text: { body: text },
        }),
      }
    );
    return {
      channel: "WA_CLOUD",
      delivered: res.ok,
      error: res.ok ? undefined : `WA Cloud error ${res.status}`,
    };
  }

  return {
    channel: "WA_LINK",
    delivered: true,
    actionUrl: buildWhatsAppShareLink(payload.recipientPhone, text),
  };
}
