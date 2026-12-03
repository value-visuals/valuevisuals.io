"use client";

import { useRef, useState, type FormEvent } from "react";
import { ArrowRight, Bell, Check, Mail, ShieldCheck } from "lucide-react";
import {
  SUBSCRIPTION_INTERESTS,
  EMAIL_PATTERN,
  type SubscriptionInterest,
} from "@/lib/subscription";

export default function SubscribeForm() {
  const [email, setEmail] = useState("");
  const [interests, setInterests] = useState<SubscriptionInterest[]>([]);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting.current) return;

    setSuccess(false);
    setMessage("");

    const normalized = email.trim();

    if (normalized.length > 254 || !EMAIL_PATTERN.test(normalized)) {
      return setMessage("Enter a valid email address.");
    }

    if (!interests.length) {
      return setMessage("Select at least one subscription preference.");
    }

    submitting.current = true;
    setBusy(true);

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: normalized,
          interests,
        }),
        signal: AbortSignal.timeout(40000),
      });

      if (!response.ok) {
        setMessage(
          response.status === 429
            ? "Too many requests. Try again later."
            : response.status === 400
              ? "Please check your subscription details."
              : "Unable to subscribe right now. Please try again."
        );
        return;
      }

      setSuccess(true);
      setMessage("Subscription request received. Thank you!");
      setEmail("");
      setInterests([]);
    } catch {
      setMessage("Unable to subscribe right now. Please try again.");
    } finally {
      setBusy(false);
      submitting.current = false;
    }
  }

  return (
    <section
      className="enterprise-panel landing-subscribe"
      id="subscribe"
      aria-labelledby="subscribe-title"
    >
      <div className="panel-top">
        <div className="panel-kicker">
          <Bell size={15}/> SUBSCRIBE
        </div>
        <span className="panel-top-icon">
          <Mail size={17}/>
        </span>
      </div>

      <h2 id="subscribe-title">Stay informed.</h2>

      <p className="landing-subscribe-description">
        Follow what we are building and what is happening in the markets.
        Choose the updates that matter to you.
      </p>

      <form onSubmit={submit} noValidate className="landing-form">
        <label className="landing-label" htmlFor="subscribe-email">
          Email address
        </label>

        <div className="auth-field landing-email">
          <Mail size={16}/>
          <input
            id="subscribe-email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            maxLength={254}
            disabled={busy}
          />
        </div>

        <fieldset className="landing-interests" disabled={busy}>
          <legend>
            Subscription preferences <span>· Select any</span>
          </legend>

          <div className="landing-chips">
            {SUBSCRIPTION_INTERESTS.map(({ id, label }) => (
              <label
                key={id}
                className={`vv-interest-chip${
                  interests.includes(id) ? " active" : ""
                }`}
              >
                <input
                  type="checkbox"
                  name="interests"
                  value={id}
                  checked={interests.includes(id)}
                  onChange={e =>
                    setInterests(current =>
                      e.target.checked
                        ? [...current, id]
                        : current.filter(i => i !== id)
                    )
                  }
                />
                <span className="landing-check" aria-hidden="true">
                  <Check size={11}/>
                </span>
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <button
          type="submit"
          className="btn-primary landing-submit"
          disabled={busy}
        >
          {busy ? "Subscribing…" : "Subscribe"}
          <ArrowRight size={16}/>
        </button>

        {message && (
          <p
            className={`landing-form-message${success ? " success" : ""}`}
            role={success ? "status" : "alert"}
          >
            {message}
          </p>
        )}

        <p className="landing-form-note">
          <ShieldCheck size={14}/>
          Receive only the updates you select.
        </p>
      </form>
    </section>
  );
}