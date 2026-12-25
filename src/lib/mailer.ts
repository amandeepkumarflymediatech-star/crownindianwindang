import nodemailer from "nodemailer";
import { getCmsSiteSettings } from "./cms-store";

export interface InquiryEmailPayload {
  formType: "book-a-table" | "catering" | "contact";
  name: string;
  email: string;
  phone: string;
  date?: string;
  time?: string;
  guests?: string;
  message?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getFormHeading(formType: InquiryEmailPayload["formType"]): string {
  if (formType === "book-a-table") return "Table Reservation Request";
  if (formType === "catering") return "Catering Inquiry";
  return "Contact Us Message";
}

export async function sendInquiryEmails(
  payload: InquiryEmailPayload
): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const port = Number(process.env.SMTP_PORT || "587");
  const secure = process.env.SMTP_SECURE === "true" || port === 465;

  if (!host) {
    return { sent: false, skipped: true, error: "SMTP_HOST is not configured." };
  }
  if (!user && !process.env.ALLOW_UNAUTHENTICATED_SMTP) {
    return { sent: false, skipped: true, error: "SMTP_USER is not configured." };
  }

  const settings = await getCmsSiteSettings();
  const recipient =
    process.env.MAIL_TO?.trim() || settings.email || user || "crownindianwindang@gmail.com";
  const fromAddress =
    process.env.SMTP_FROM?.trim() ||
    (user ? `"${settings.brandName}" <${user}>` : `"${settings.brandName}" <no-reply@crownindianwindang.com.au>`);

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    ...(user && pass ? { auth: { user, pass } } : {}),
  });

  const label = getFormHeading(payload.formType);
  const subject =
    payload.formType === "book-a-table"
      ? `[Table Booking] ${payload.name}${payload.date ? ` - ${payload.date}` : ""}`
      : payload.formType === "catering"
      ? `[Catering Inquiry] ${payload.name}${payload.date ? ` - ${payload.date}` : ""}`
      : `[Contact Message] ${payload.name}`;

  const textBody = [
    `${label} — ${settings.brandName}`,
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    `Phone: ${payload.phone}`,
    ...(payload.date ? [`Preferred Date: ${payload.date}`] : []),
    ...(payload.time ? [`Preferred Time: ${payload.time}`] : []),
    ...(payload.guests ? [`Guests: ${payload.guests}`] : []),
    `Message: ${payload.message || "(No additional message)"}`,
  ].join("\n");

  const htmlBody = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5e0d5;border-radius:12px;overflow:hidden;">
      <div style="background:#1A2D1F;padding:20px 24px;color:#ffffff;">
        <p style="margin:0;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#FF9C00;">${escapeHtml(settings.brandName)}</p>
        <h2 style="margin:6px 0 0;font-size:20px;">${escapeHtml(label)}</h2>
      </div>
      <div style="padding:24px;background:#ffffff;color:#1A2D1F;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr><td style="padding:8px 0;font-weight:bold;width:140px;">Name:</td><td style="padding:8px 0;">${escapeHtml(payload.name)}</td></tr>
          <tr><td style="padding:8px 0;font-weight:bold;">Email:</td><td style="padding:8px 0;"><a href="mailto:${escapeHtml(payload.email)}">${escapeHtml(payload.email)}</a></td></tr>
          <tr><td style="padding:8px 0;font-weight:bold;">Phone:</td><td style="padding:8px 0;"><a href="tel:${escapeHtml(payload.phone)}">${escapeHtml(payload.phone)}</a></td></tr>
          ${
            payload.date
              ? `<tr><td style="padding:8px 0;font-weight:bold;">Preferred Date:</td><td style="padding:8px 0;">${escapeHtml(payload.date)}</td></tr>`
              : ""
          }
          ${
            payload.time
              ? `<tr><td style="padding:8px 0;font-weight:bold;">Preferred Time:</td><td style="padding:8px 0;">${escapeHtml(payload.time)}</td></tr>`
              : ""
          }
          ${
            payload.guests
              ? `<tr><td style="padding:8px 0;font-weight:bold;">Guests:</td><td style="padding:8px 0;">${escapeHtml(payload.guests)}</td></tr>`
              : ""
          }
        </table>
        <div style="margin-top:16px;padding:14px;background:#faf7f0;border-radius:8px;font-size:14px;line-height:1.5;">
          <strong>Message:</strong><br/>
          ${escapeHtml(payload.message || "No additional message provided.").replace(/\n/g, "<br/>")}
        </div>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: fromAddress,
    to: recipient,
    replyTo: payload.email,
    subject,
    text: textBody,
    html: htmlBody,
  });

  // Send polite confirmation copy to the customer when enabled
  if (process.env.SEND_CUSTOMER_CONFIRMATION !== "false") {
    try {
      await transporter.sendMail({
        from: fromAddress,
        to: payload.email,
        subject: `We received your ${label.toLowerCase()} - ${settings.brandName}`,
        text: `Hi ${payload.name},\n\nThank you for reaching out to ${settings.brandName}. We have received your ${label.toLowerCase()} and will respond shortly.\n\nPhone: ${settings.phone}\nAddress: ${settings.address}`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5e0d5;border-radius:12px;overflow:hidden;">
            <div style="background:#1A2D1F;padding:20px 24px;color:#ffffff;">
              <h2 style="margin:0;font-size:18px;color:#FF9C00;">${escapeHtml(settings.brandName)}</h2>
            </div>
            <div style="padding:24px;background:#ffffff;color:#1A2D1F;font-size:14px;line-height:1.6;">
              <p>Hi ${escapeHtml(payload.name)},</p>
              <p>Thank you for submitting your <strong>${escapeHtml(label.toLowerCase())}</strong>. Our team has received your details and will confirm with you shortly.</p>
              <p style="margin-top:16px;color:#525c55;">For urgent bookings, please call <a href="tel:${escapeHtml(settings.phone)}">${escapeHtml(settings.phone)}</a>.<br/>${escapeHtml(settings.address)}</p>
            </div>
          </div>
        `,
      });
    } catch (confirmErr) {
      console.warn("[mailer] Customer confirmation email failed:", confirmErr);
    }
  }

  return { sent: true };
}
