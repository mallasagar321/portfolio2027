import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { contactForm, profile } from "../portfolio";
import { useI18n } from "../i18n/I18nProvider";
import Icon from "./Icon";
import SectionTitle from "./SectionTitle";
import SocialLinks from "./SocialLinks";

type SendStatus = "idle" | "sending" | "sent" | "error";

export default function Contact() {
  const { t } = useI18n();
  const [draft, setDraft] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const [emailStatus, setEmailStatus] = useState<"idle" | "copied" | "failed">("idle");
  const emailText = useRef<HTMLSpanElement>(null);
  const emailTimer = useRef(0);

  // When contactForm.endpoint is set in portfolio.ts the form sends the message for real.
  // When it is empty, the form only prepares a draft (nothing is sent or stored).
  const canSend = Boolean(contactForm.endpoint);

  function prepareDraft(values: FormData) {
    setCopyStatus("");
    setDraft(
      `Hi Sagar,\n\n${values.get("message")}\n\n${values.get("name")}\n${values.get("email")}`,
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget; // keep a reference: currentTarget is cleared after an await
    const values = new FormData(form);

    if (!canSend) {
      prepareDraft(values);
      return;
    }

    // Spam trap: real visitors never see or fill this field. Bots do. Pretend it worked.
    if (String(values.get("_gotcha") ?? "").trim() !== "") {
      setSendStatus("sent");
      form.reset();
      return;
    }

    const name = String(values.get("name") ?? "").trim();
    const email = String(values.get("email") ?? "").trim();
    const payload: Record<string, string> = {
      name,
      email,
      message: String(values.get("message") ?? "").trim(),
      subject: `Portfolio inquiry from ${name}`,
      from_name: "Portfolio contact form",
      _replyto: email, // Formspree reply-to; Web3Forms uses the "email" field
    };
    if (contactForm.accessKey) payload.access_key = contactForm.accessKey;

    setSendStatus("sending");
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(contactForm.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.success === false) {
        throw new Error("The form service rejected the message");
      }
      setSendStatus("sent");
      setDraft("");
      form.reset();
    } catch {
      // Network error, timeout or rejection: the visitor still gets a draft to email themselves
      setSendStatus("error");
      prepareDraft(values);
    } finally {
      window.clearTimeout(timeout);
    }
  }

  // Copies the contact address. Uses the Clipboard API where available; otherwise falls back
  // to selecting the visible address so the visitor can press Ctrl/Cmd + C themselves.
  async function copyEmail() {
    let result: "copied" | "failed" = "failed";
    try {
      await navigator.clipboard.writeText(profile.email);
      result = "copied";
    } catch {
      const node = emailText.current;
      if (node) {
        const range = document.createRange();
        range.selectNodeContents(node);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
        try {
          if (document.execCommand("copy")) result = "copied";
        } catch {
          // The address stays selected for a manual copy.
        }
      }
    }
    setEmailStatus(result);
    window.clearTimeout(emailTimer.current);
    emailTimer.current = window.setTimeout(() => setEmailStatus("idle"), 2500);
  }

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(draft);
      setCopyStatus("Draft copied.");
    } catch {
      setCopyStatus("Could not copy. Select the draft or download it instead.");
    }
  }

  return (
    <section id="contact" className="page-section contact-section">
      <div className="wrap split">
        <div>
          <SectionTitle
            index="09"
            label={t("contact.label")}
            title={t("contact.title")}
            description={t("contact.description")}
          />
          <div className="contact-email">
            {profile.email ? (
              <>
                <a className="text-link" href={`mailto:${profile.email}`}>
                  <Icon name="mail" size={18} />
                  <span ref={emailText}>{profile.email}</span>
                </a>
                <button
                  type="button"
                  className={emailStatus === "copied" ? "copy-email is-copied" : "copy-email"}
                  onClick={copyEmail}
                  aria-label={t("contact.copyLabel")}
                >
                  <Icon name={emailStatus === "copied" ? "check" : "copy"} size={16} />
                  {emailStatus === "copied" ? t("contact.copied") : t("contact.copy")}
                </button>
                <span className="sr-only" role="status">
                  {emailStatus === "copied"
                    ? "Email address copied to the clipboard."
                    : emailStatus === "failed"
                      ? "Could not copy automatically. The address is selected, press Ctrl or Command and C."
                      : ""}
                </span>
                {emailStatus === "failed" && (
                  <span className="muted small-print" aria-hidden="true">
                    Press Ctrl/Cmd + C to copy the selected address.
                  </span>
                )}
              </>
            ) : (
              <span className="muted muted-with-icon">
                <Icon name="mail" size={18} /> Email address not listed
              </span>
            )}
            <a className="text-link" href={profile.resume} download>
              <Icon name="download" size={18} />
              {t("contact.resume")}
            </a>
          </div>
          <SocialLinks variant="labeled" />
        </div>
        <form onSubmit={handleSubmit} className="panel contact-form" data-reveal>
          <div className="hp-field" aria-hidden="true">
            <label>
              Leave this field empty
              <input name="_gotcha" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <div className="form-row">
            <label>
              {t("contact.name")}
              <input
                name="name"
                placeholder="Name"
                autoComplete="name"
                maxLength={100}
                required
              />
            </label>
            <label>
              {t("contact.email")}
              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                autoComplete="email"
                inputMode="email"
                maxLength={150}
                required
              />
            </label>
          </div>
          <label>
            {t("contact.message")}
            <textarea
              name="message"
              placeholder="Tell me a little about your project…"
              rows={5}
              minLength={10}
              maxLength={4000}
              required
            />
          </label>
          <button
            type="submit"
            className="button button-primary"
            disabled={sendStatus === "sending"}
          >
            {canSend ? (sendStatus === "sending" ? t("contact.sending") : t("contact.send")) : t("contact.prepare")}{" "}
            <Icon name="arrow" size={17} />
          </button>
          <p
            className={`small-print form-status ${sendStatus === "sent" ? "is-success" : sendStatus === "error" ? "is-error" : "muted"}`}
            role="status"
            aria-live="polite"
          >
            {sendStatus === "sent"
              ? "Message sent. Thank you, I will reply by email."
              : sendStatus === "error"
                ? "The message could not be sent. A draft is ready below, so you can email it instead."
                : canSend
                  ? "Your message is sent to my inbox through a form service."
                  : "Prepares a draft. Nothing is sent or stored."}
          </p>
          {draft && (
            <div className="draft">
              <label>
                Your draft
                <textarea value={draft} readOnly rows={5} />
              </label>
              <div className="actions">
                {profile.email && (
                  <a
                    className="button button-small"
                    href={`mailto:${profile.email}?subject=Portfolio%20inquiry&body=${encodeURIComponent(draft)}`}
                  >
                    Open email app
                  </a>
                )}
                <button type="button" className="button button-small" onClick={copyDraft}>
                  Copy draft
                </button>
                <a
                  className="button button-small"
                  download="message-for-sagar.txt"
                  href={`data:text/plain;charset=utf-8,${encodeURIComponent(draft)}`}
                >
                  Download draft
                </a>
              </div>
              <p className="muted small-print" role="status">
                {copyStatus || "Your draft is ready."}
              </p>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
