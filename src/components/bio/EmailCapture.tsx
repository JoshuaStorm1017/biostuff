"use client";
import { useState } from "react";

/** Visitor-facing email signup block. Posts to /api/signup (public endpoint). */
export function EmailCapture({
  handle,
  title,
  prompt,
}: {
  handle: string;
  title: string;
  prompt: string;
}) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending" || status === "done") return;
    setStatus("sending");
    setMessage("");
    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle, email }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setStatus("done");
        setMessage(data.alreadySubscribed ? "You're already on the list — thanks!" : "You're in. Thanks!");
      } else {
        setStatus("error");
        setMessage(data.error || "Something went wrong.");
      }
    } catch {
      setStatus("error");
      setMessage("Network error — try again.");
    }
  }

  return (
    <div className="bio-email bio-rise" style={{ animationDelay: "0.5s" }}>
      <div className="bio-email-title">{title}</div>
      {prompt ? <div className="bio-email-prompt">{prompt}</div> : null}
      {status === "done" ? (
        <div className="bio-email-msg" role="status">
          {message}
        </div>
      ) : (
        <form className="bio-email-form" onSubmit={submit}>
          <input
            className="bio-email-input"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            placeholder="you@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-label="Email address"
          />
          <button className="bio-email-btn" type="submit" disabled={status === "sending"}>
            {status === "sending" ? "…" : "Subscribe"}
          </button>
        </form>
      )}
      {status === "error" ? (
        <div className="bio-email-msg" role="alert" style={{ color: "#ff8080" }}>
          {message}
        </div>
      ) : null}
    </div>
  );
}
