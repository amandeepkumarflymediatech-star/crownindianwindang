"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import type { PublicTurnstileConfig } from "@/lib/turnstile";
import { TurnstileWidget } from "./TurnstileWidget";
import { swalError, swalSuccess } from "@/lib/swal";

export function InquiryForm({
  formType,
  submitLabel = "Send Message",
  includeDate = false,
  darkSurface = false,
  darkButton = false,
  initialTurnstile,
}: {
  formType: "book-a-table" | "catering" | "contact";
  submitLabel?: string;
  includeDate?: boolean;
  darkSurface?: boolean;
  darkButton?: boolean;
  initialTurnstile?: PublicTurnstileConfig;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("6:30 PM");
  const [guests, setGuests] = useState("2");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const [turnstileFailed, setTurnstileFailed] = useState(false);

  const [turnstile, setTurnstile] = useState<PublicTurnstileConfig | null>(
    initialTurnstile ?? null
  );
  const [turnstileToken, setTurnstileToken] = useState("");
  const [resetNonce, setResetNonce] = useState(0);

  useEffect(() => {
    if (initialTurnstile !== undefined) {
      setTurnstile(initialTurnstile);
      return;
    }
    let active = true;
    void fetch("/api/inquiry/", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((cfg: PublicTurnstileConfig | null) => {
        if (active && cfg) setTurnstile(cfg);
      })
      .catch(() => {
        // Ignore config fetch failures
      });
    return () => {
      active = false;
    };
  }, [initialTurnstile]);

  const captchaActive = Boolean(turnstile?.enabled && turnstile.siteKey);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (captchaActive && !turnstileToken) {
      const msg = "Please complete the Cloudflare Turnstile verification before submitting.";
      setStatus("error");
      setFeedback(msg);
      void swalError("Verification Required", msg);
      return;
    }

    setStatus("submitting");
    setFeedback("");

    try {
      const res = await fetch("/api/inquiry/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formType,
          name,
          email,
          phone,
          date,
          ...(formType === "book-a-table" ? { time, guests } : {}),
          ...(formType === "catering" ? { guests } : {}),
          message,
          turnstileToken: captchaActive ? turnstileToken : undefined,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (captchaActive) {
        setTurnstileToken("");
        setResetNonce((n) => n + 1);
      }

      if (!res.ok || !data.ok) {
        const errMsg = data.error || "Please check your details and try again.";
        setStatus("error");
        setFeedback(errMsg);
        void swalError("Submission Failed", errMsg);
        return;
      }
      const okMsg = data.message || "Thank you! Your inquiry has been received.";
      setStatus("success");
      setFeedback(okMsg);
      void swalSuccess(
        formType === "book-a-table"
          ? "Booking Request Sent!"
          : formType === "catering"
          ? "Catering Inquiry Sent!"
          : "Message Sent!",
        okMsg
      );
      setName("");
      setEmail("");
      setPhone("");
      setDate("");
      setTime("6:30 PM");
      setGuests("2");
      setMessage("");
    } catch {
      if (captchaActive) {
        setTurnstileToken("");
        setResetNonce((n) => n + 1);
      }
      const netMsg = "Network error while submitting. Please call us on 0242183242.";
      setStatus("error");
      setFeedback(netMsg);
      void swalError("Network Error", netMsg);
    }
  }

  const inputClass = darkSurface
    ? "w-full rounded-lg border border-white/25 bg-white px-4 py-3 text-sm text-[#1a2d1f] placeholder:text-[#69727d] focus:border-[#ff9c00] focus:outline-none"
    : "w-full rounded-xl border border-[#1a2d1f]/20 bg-white px-4 py-3 text-sm text-[#1a2d1f] placeholder:text-[#69727d] focus:border-[#ff9c00] focus:outline-none";

  const resolvedTheme =
    turnstile?.theme && turnstile.theme !== "auto"
      ? turnstile.theme
      : darkSurface
      ? "dark"
      : "light";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <input
          type="text"
          name="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your Name"
          aria-label="Your Name"
          className={inputClass}
        />
        <input
          type="email"
          name="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your Email"
          aria-label="Your Email"
          className={inputClass}
        />
      </div>

      <div className={`grid gap-4 ${includeDate ? "sm:grid-cols-2" : ""}`}>
        <input
          type="tel"
          name="phone"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone No."
          aria-label="Phone Number"
          className={inputClass}
        />
        {includeDate && (
          <input
            type="date"
            name="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-label="Preferred Date"
            className={inputClass}
          />
        )}
      </div>

      {formType === "book-a-table" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={`mb-1 block text-xs font-medium ${darkSurface ? "text-white/80" : "text-[#525c55]"}`}>
              Preferred Time *
            </label>
            <select
              name="time"
              required
              value={time}
              onChange={(e) => setTime(e.target.value)}
              aria-label="Preferred Time"
              className={inputClass}
            >
              <option value="12:00 PM">12:00 PM (Lunch)</option>
              <option value="12:30 PM">12:30 PM (Lunch)</option>
              <option value="1:00 PM">1:00 PM (Lunch)</option>
              <option value="1:30 PM">1:30 PM (Lunch)</option>
              <option value="4:30 PM">4:30 PM (Dinner)</option>
              <option value="5:00 PM">5:00 PM (Dinner)</option>
              <option value="5:30 PM">5:30 PM (Dinner)</option>
              <option value="6:00 PM">6:00 PM (Dinner)</option>
              <option value="6:30 PM">6:30 PM (Dinner)</option>
              <option value="7:00 PM">7:00 PM (Dinner)</option>
              <option value="7:30 PM">7:30 PM (Dinner)</option>
              <option value="8:00 PM">8:00 PM (Dinner)</option>
              <option value="8:30 PM">8:30 PM (Dinner)</option>
            </select>
          </div>
          <div>
            <label className={`mb-1 block text-xs font-medium ${darkSurface ? "text-white/80" : "text-[#525c55]"}`}>
              Number of Guests *
            </label>
            <select
              name="guests"
              required
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              aria-label="Number of Guests"
              className={inputClass}
            >
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "12", "15", "20+"].map((n) => (
                <option key={n} value={n}>
                  {n} {n === "1" ? "Guest" : "Guests"}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {formType === "catering" && (
        <div>
          <label className={`mb-1 block text-xs font-medium ${darkSurface ? "text-white/80" : "text-[#525c55]"}`}>
            Estimated Guest Count
          </label>
          <input
            type="number"
            min={10}
            max={1000}
            name="guests"
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
            placeholder="Estimated number of guests (e.g. 50)"
            aria-label="Estimated Guest Count"
            className={inputClass}
          />
        </div>
      )}

      <textarea
        name="message"
        rows={4}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder={
          formType === "book-a-table"
            ? "Dietary notes, highchair needed, or special occasion requests..."
            : formType === "catering"
            ? "Tell us about your event venue and preferred dishes..."
            : "Type your message here..."
        }
        aria-label="Message"
        className={inputClass}
      />

      {captchaActive && turnstile && (
        <div className="space-y-1.5">
          <TurnstileWidget
            siteKey={turnstile.siteKey}
            theme={resolvedTheme}
            resetNonce={resetNonce}
            onVerify={(token) => {
              setTurnstileToken(token);
              setTurnstileFailed(false);
              if (status === "error") {
                setStatus("idle");
                setFeedback("");
              }
            }}
            onExpire={() => setTurnstileToken("")}
            onError={() => {
              setTurnstileToken("");
              setTurnstileFailed(true);
              setStatus("error");
              setFeedback("Turnstile verification could not load.");
            }}
          />
          <p
            className={`inline-flex items-center gap-1 text-[11px] ${
              darkSurface ? "text-white/65" : "text-[#525c55]"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#ff9c00]" />
            Protected by Cloudflare Turnstile
          </p>
        </div>
      )}

      {formType === "book-a-table" && (
        <p className={`text-xs ${darkSurface ? "text-white/75" : "text-[#525c55]"}`}>
          Table requests are reviewed promptly by our team. For bookings within 2 hours or same-day
          changes, please call{" "}
          <a href="tel:0242183242" className="font-semibold text-[#b86e00] underline">
            0242183242
          </a>
          .
        </p>
      )}

      <button
        type="submit"
        disabled={status === "submitting" || (captchaActive && !turnstileToken)}
        className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold shadow-sm transition disabled:opacity-60 sm:w-auto ${
          darkButton
            ? "bg-[#1A2D1F] text-white hover:bg-black"
            : "bg-[#FF9C00] text-[#1A2D1F] hover:bg-[#e08900]"
        }`}
      >
        {status === "submitting" && <Loader2 className="h-4 w-4 animate-spin" />}
        {submitLabel}
      </button>

      {status === "success" && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-sm text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <p>{feedback}</p>
        </div>
      )}

      {status === "error" && (
        <div className="rounded-xl border border-red-400/40 bg-red-500/10 p-3.5 text-sm text-red-700">
          {turnstileFailed ? (
            <>
              Security check failed to load. Please refresh the page or call{" "}
              <a href="tel:0242183242" className="font-semibold underline">
                0242183242
              </a>
              .
            </>
          ) : (
            feedback
          )}
        </div>
      )}
    </form>
  );
}
