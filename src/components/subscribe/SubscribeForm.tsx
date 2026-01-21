"use client";

import { useId, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export default function SubscribeForm() {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [hp, setHp] = useState("");
  const id = useId();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    if (hp) return;

    const trimmed = email.trim();
    if (!/.+@.+\..+/.test(trimmed)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setPending(true);
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
        cache: "no-store",
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Request failed with ${res.status}`);
      }

      toast.success("You're subscribed! Check your email.");
      setEmail("");
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast.error(err.message);
      } else {
        toast.error("Something went wrong");
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mx-auto flex flex-col sm:flex-row w-full max-w-[22rem] sm:max-w-none sm:w-fit items-center gap-2 rounded-2xl"
      noValidate
    >

      <label htmlFor={`${id}-email`} className="sr-only">
        Email address
      </label>

      <input
        id={`${id}-email`}
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={pending}
        className="rounded-xl border bg-background px-4 py-3 text-base outline-none focus:ring-2 focus:ring-ring/40"
        required
      />

      <div className="hidden">
        <label htmlFor={`${id}-company`}>Company</label>
        <input
          id={`${id}-company`}
          type="text"
          value={hp}
          onChange={(e) => setHp(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <Button
        type="submit"
        size="lg"
        className="w-fit"
        disabled={pending}
      >
        {pending ? "Submitting..." : "Subscribe"}
      </Button>
    </form>
  );
}
