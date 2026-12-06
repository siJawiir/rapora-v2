import { afterEach, describe, expect, it, vi } from "vitest";
import {
  escapeHtml,
  sendEmailWithResend,
  sendPasswordResetEmail,
} from "./email";

describe("email notifications (Resend)", () => {
  const originalApiKey = process.env.RESEND_API_KEY;
  const originalFrom = process.env.RESEND_FROM_EMAIL;

  afterEach(() => {
    if (originalApiKey === undefined) {
      delete process.env.RESEND_API_KEY;
    } else {
      process.env.RESEND_API_KEY = originalApiKey;
    }

    if (originalFrom === undefined) {
      delete process.env.RESEND_FROM_EMAIL;
    } else {
      process.env.RESEND_FROM_EMAIL = originalFrom;
    }

    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("meng-escape karakter HTML berbahaya", () => {
    expect(escapeHtml(`<script>"'&`)).toBe("&lt;script&gt;&quot;&#39;&amp;");
  });

  it("fallback ke dev-log saat RESEND_API_KEY belum diset", async () => {
    delete process.env.RESEND_API_KEY;
    const writeSpy = vi
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);

    const res = await sendPasswordResetEmail({
      to: "guru@sekolah.sch.id",
      name: "Budi",
      resetUrl: "http://localhost:3000/reset-password?token=abc",
    });

    expect(res.delivered).toBe(false);
    expect(res.provider).toBe("dev-log");
    expect(writeSpy).toHaveBeenCalledOnce();
  });

  it("mengirim email via Resend REST API dengan default onboarding@resend.dev", async () => {
    process.env.RESEND_API_KEY = "re_test_key";
    delete process.env.RESEND_FROM_EMAIL;

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: "re_123" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    const res = await sendEmailWithResend({
      to: "user@example.com",
      subject: "Tes",
      html: "<p>Halo</p>",
    });

    expect(res).toEqual({
      delivered: true,
      provider: "resend",
      id: "re_123",
    });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.method).toBe("POST");
    expect((init.headers as Record<string, string>).Authorization).toBe(
      "Bearer re_test_key"
    );
    expect(typeof init.body).toBe("string");
    expect(init.body).toContain("onboarding@resend.dev");
  });

  it("menangani kegagalan HTTP 422 dari Resend dengan pesan error", async () => {
    process.env.RESEND_API_KEY = "re_test_key";
    vi.spyOn(process.stderr, "write").mockImplementation(() => true);

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: "Invalid domain" }), {
        status: 422,
        headers: { "Content-Type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    const res = await sendEmailWithResend({
      to: "user@example.com",
      subject: "Tes",
      html: "<p>Halo</p>",
    });

    expect(res).toEqual({
      delivered: false,
      provider: "resend",
      error: "Invalid domain",
    });
  });
});
