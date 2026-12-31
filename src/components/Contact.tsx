"use client";
import { useState, useRef } from "react";
import { ArrowUpRight, Check, Copy, Send } from "lucide-react";
import { person } from "@/data/identity";
import { empty, limits, draft, validate } from "@/contact";
export function CopyEmail() {
  const [msg, update] = useState("");
  return (
    <>
      <button
        type="button"
        className="icon copy"
        aria-label="Copy email"
        title="Copy email"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(person.email);
            update("Email copied");
          } catch {
            update("Select the email address to copy it manually.");
          }
          setTimeout(() => update(""), 3200);
        }}
      >
        {msg === "Email copied" ? <Check size={17} /> : <Copy size={17} />}
      </button>
      <span className="feedback" role="status">
        {msg}
      </span>
    </>
  );
}
export function ContactForm({ configured }: { configured: boolean }) {
  const [form, set] = useState(empty);
  const [status, report] = useState("");
  const [busy, loading] = useState(false);
  const waiting = useRef(false);
  const [fallback, offer] = useState(!configured);
  function bind(key: keyof typeof limits) {
    return {
      name: key,
      value: form[key],
      required: true,
      maxLength: limits[key],
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => {
        set({ ...form, [key]: e.target.value });
        report("");
      },
    };
  }
  return (
    <form
      className="contact-form glass"
      onSubmit={async (e) => {
        e.preventDefault();
        if (waiting.current) return;
        if (!validate(form)) {
          report("Enter your name, a valid email and a message.");
          return;
        }
        if (!configured) {
          offer(true);
          return;
        }
        waiting.current = true;
        loading(true);
        report("Sending…");
        try {
          const r = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(form),
            signal: AbortSignal.timeout(15000),
          });
          if (r.ok && (await r.json()).sent) {
            report("Thank you! Your message was sent.");
            set(empty);
            offer(false);
          } else {
            offer(true);
            report(
              r.status === 429
                ? "Please wait a minute before trying again."
                : "Message not sent. Try again or use your email app.",
            );
          }
        } catch {
          report("Couldn’t confirm delivery. Try again or use your email app.");
          offer(true);
        } finally {
          waiting.current = false;
          loading(false);
        }
      }}
    >
      <label>
        Your Name
        <input {...bind("name")} autoComplete="name" readOnly={busy} />
      </label>
      <label>
        Your Email
        <input
          {...bind("email")}
          autoComplete="email"
          type="email"
          readOnly={busy}
        />
      </label>
      <label>
        Your Message
        <textarea {...bind("message")} rows={5} readOnly={busy} />
      </label>
      <label className="trap" aria-hidden>
        Website
        <input
          tabIndex={-1}
          autoComplete="off"
          name="website"
          value={form.website}
          onChange={(e) => set({ ...form, website: e.target.value })}
        />
      </label>
      {configured && (
        <button className="cta primary" disabled={busy} type="submit">
          {busy ? "Sending…" : "Send Message"} <Send size={18} />
        </button>
      )}
      <p role="status" className="form-status">
        {status}
      </p>
      {fallback && (
        <div className="fallback">
          <p>
            {configured
              ? ""
              : "Send your message through your email app. You can also copy my email address."}
          </p>
          <a className="cta primary" href={draft(form)}>
            Open email app <ArrowUpRight size={18} />
          </a>
        </div>
      )}
    </form>
  );
}
