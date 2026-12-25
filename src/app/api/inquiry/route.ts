import { NextResponse } from "next/server";
import { addCmsInquiry } from "@/lib/cms-store";
import { sendInquiryEmails } from "@/lib/mailer";
import {
  getPublicTurnstileConfig,
  getTurnstileConfig,
  verifyTurnstileToken,
} from "@/lib/turnstile";

export const dynamic = "force-dynamic";

interface InquiryPayload {
  formType?: "book-a-table" | "catering" | "contact";
  name?: string;
  email?: string;
  phone?: string;
  date?: string;
  time?: string;
  guests?: string;
  message?: string;
  turnstileToken?: string;
}

export async function GET() {
  return NextResponse.json(await getPublicTurnstileConfig(), {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as InquiryPayload;
    const name = body.name?.trim();
    const email = body.email?.trim();
    const phone = body.phone?.trim();

    if (!name || !email || !phone) {
      return NextResponse.json(
        { ok: false, error: "Name, email, and phone number are required." },
        { status: 400 }
      );
    }

    const turnstile = await getTurnstileConfig();
    if (turnstile.enabled) {
      const token = body.turnstileToken?.trim() || "";
      if (!token) {
        return NextResponse.json(
          { ok: false, error: "Please complete the Cloudflare Turnstile security check." },
          { status: 400 }
        );
      }
      const forwardedFor = req.headers.get("x-forwarded-for");
      const remoteIp =
        req.headers.get("cf-connecting-ip") ||
        (forwardedFor ? forwardedFor.split(",")[0].trim() : undefined) ||
        req.headers.get("x-real-ip") ||
        undefined;

      const check = await verifyTurnstileToken(token, remoteIp);
      if (!check.ok) {
        return NextResponse.json(
          {
            ok: false,
            error: "Cloudflare Turnstile verification failed. Please retry the security check.",
          },
          { status: 403 }
        );
      }
    }

    const formType = body.formType || "contact";
    const cleanDate = body.date?.trim() || "";
    const cleanTime = body.time?.trim() || "";
    const cleanGuests = body.guests?.trim() || "";
    const rawMessage = body.message?.trim() || "";

    const metaParts = [
      cleanGuests ? `Guests: ${cleanGuests}` : "",
      cleanTime ? `Time: ${cleanTime}` : "",
    ].filter(Boolean);
    const cleanMessage = [metaParts.join(" | "), rawMessage].filter(Boolean).join("\n");

    await addCmsInquiry({
      formType,
      name,
      email,
      phone,
      date: cleanDate,
      message: cleanMessage,
    });

    let emailSent = false;
    try {
      const mailResult = await sendInquiryEmails({
        formType,
        name,
        email,
        phone,
        date: cleanDate,
        time: cleanTime,
        guests: cleanGuests,
        message: rawMessage || cleanMessage,
      });
      emailSent = mailResult.sent;
    } catch (mailErr) {
      console.error("[api/inquiry] Nodemailer error:", mailErr);
    }

    const webhookUrl = process.env.INQUIRY_WEBHOOK_URL;
    if (webhookUrl) {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formType,
          name,
          email,
          phone,
          date: cleanDate,
          time: cleanTime,
          guests: cleanGuests,
          message: cleanMessage,
          submittedAt: new Date().toISOString(),
        }),
      });
    }

    return NextResponse.json({
      ok: true,
      emailSent,
      message:
        formType === "book-a-table"
          ? "Thank you! Your table reservation request has been received. For immediate confirmation, please call 0242183242."
          : formType === "catering"
          ? "Thank you! Our catering team will review your event details and reach out shortly."
          : "Thank you for contacting Crown Indian Cuisine Windang. We will get back to you soon!",
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
