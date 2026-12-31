"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import Script from "next/script";
import { ArrowRight, Bell, Check, Mail, ShieldCheck } from "lucide-react";
import { SUBSCRIPTION_INTERESTS, EMAIL_PATTERN, type SubscriptionInterest } from "@/lib/subscription";

type TurnstileApi = {
  render: (container: HTMLElement, options: {
    sitekey: string;
    action: string;
    theme: "auto";
    size: "flexible" | "compact";
    callback: (token: string) => void;
    "expired-callback": () => void;
    "timeout-callback": () => void;
    "error-callback": () => boolean;
    "response-field": boolean;
  }) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

const SITE_KEY = process.env.NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY?.trim() || "";
const VERIFY_REQUIRED = "Complete the security check before subscribing.";
const VERIFY_UNAVAILABLE = "Security verification is unavailable. Please try again.";
const getTurnstile = () => (window as Window & { turnstile?: TurnstileApi }).turnstile;

function subscriptionError(status: number) {
  switch (status) {
    case 400: return "Please check your subscription details.";
    case 403: return "Security verification failed. Please try again.";
    case 422: return "Enter an email address with a valid email domain.";
    case 429: return "Too many requests. Try again later.";
    case 503: return "Verification is temporarily unavailable. Please try again.";
    default: return "Unable to subscribe right now. Please try again.";
  }
}

export default function SubscribeForm() {
  const [email, setEmail] = useState("");
  const [interests, setInterests] = useState<SubscriptionInterest[]>([]);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  const [scriptReady, setScriptReady] = useState(false);
  const [verificationError, setVerificationError] = useState("");
  const submitting = useRef(false);
  const turnstileContainer = useRef<HTMLDivElement>(null);
  const turnstileToken = useRef("");
  const widgetId = useRef<string | null>(null);

  useEffect(() => {
    if (!scriptReady || !SITE_KEY || !turnstileContainer.current) return;

    const turnstile = getTurnstile();
    if (!turnstile) {
      setVerificationError(VERIFY_UNAVAILABLE);
      return;
    }

    let active = true;

    try {
      widgetId.current = turnstile.render(turnstileContainer.current, {
        sitekey: SITE_KEY,
        action: "subscribe",
        theme: "auto",
        size: turnstileContainer.current.clientWidth < 300 ? "compact" : "flexible",
        callback: token => {
          if (!active) return;
          turnstileToken.current = token;
          setVerificationError("");
          setMessage(current => current === VERIFY_REQUIRED ? "" : current);
        },
        "expired-callback": () => {
          if (active) turnstileToken.current = "";
        },
        "timeout-callback": () => {
          if (active) turnstileToken.current = "";
        },
        "error-callback": () => {
          if (active) {
            turnstileToken.current = "";
            setVerificationError(VERIFY_UNAVAILABLE);
          }
          return true;
        },
        "response-field": false,
      });
    } catch {
      setVerificationError(VERIFY_UNAVAILABLE);
    }

    return () => {
      active = false;
      turnstileToken.current = "";

      if (widgetId.current !== null) {
        try {
          turnstile.remove(widgetId.current);
        } catch {
          // Widget may already have been removed.
        }
        widgetId.current = null;
      }
    };
  }, [scriptReady]);

  const submit: NonNullable<ComponentProps<"form">["onSubmit"]> = async event => {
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

    const token = turnstileToken.current;

    if (!token) {
      if (!SITE_KEY || verificationError) return;
      return setMessage(VERIFY_REQUIRED);
    }

    submitting.current = true;
    setBusy(true);

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalized, interests, turnstileToken: token }),
        signal: AbortSignal.timeout(40000),
      });

      if (!response.ok) {
        setMessage(subscriptionError(response.status));
        return;
      }

      setSuccess(true);
      setMessage("Subscription request received. Thank you!");
      setEmail("");
      setInterests([]);
    } catch {
      setMessage("Unable to subscribe right now. Please try again.");
    } finally {
      turnstileToken.current = "";

      try {
        if (widgetId.current !== null) getTurnstile()?.reset(widgetId.current);
      } catch {
        setVerificationError(VERIFY_UNAVAILABLE);
      }

      setBusy(false);
      submitting.current = false;
    }
  };

  return (
    <section className="enterprise-panel landing-subscribe" id="subscribe" aria-labelledby="subscribe-title">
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
              <label key={id} className={`vv-interest-chip${interests.includes(id) ? " active" : ""}`}>
                <input
                  type="checkbox"
                  name="interests"
                  value={id}
                  checked={interests.includes(id)}
                  onChange={e => setInterests(current => e.target.checked ? [...current, id] : current.filter(i => i !== id))}
                />
                <span className="landing-check" aria-hidden="true">
                  <Check size={11}/>
                </span>
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        {SITE_KEY && (
          <>
            <Script
              src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
              strategy="afterInteractive"
              onReady={() => setScriptReady(true)}
              onError={() => setVerificationError(VERIFY_UNAVAILABLE)}
            />
            <div ref={turnstileContainer} style={{ marginTop: 16, overflowX: "auto" }}/>
          </>
        )}

        {(!SITE_KEY || verificationError) && (
          <p className="landing-form-message" role="alert">
            {verificationError || VERIFY_UNAVAILABLE}
          </p>
        )}

        <button type="submit" className="btn-primary landing-submit" disabled={busy}>
          {busy ? "Subscribing…" : "Subscribe"}
          <ArrowRight size={16}/>
        </button>

        {message && (
          <p className={`landing-form-message${success ? " success" : ""}`} role={success ? "status" : "alert"}>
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