"use client";

import Link from "next/link";
import { useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [resetLink, setResetLink] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    setResetLink("");

    const response = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email })
    });

    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(data.error || "Could not generate reset link");
      return;
    }

    setMessage(data.message);
    setResetLink(data.resetLink || "");
  }

  return (
    <div className="page-shell flex min-h-screen items-center justify-center">
      <Card className="w-full max-w-md p-8">
        <p className="mb-2 text-xs uppercase tracking-[0.3em] text-accent">Password recovery</p>
        <h1 className="text-3xl font-semibold">Forgot your password?</h1>
        <p className="mt-2 text-sm text-slate-300">Enter your email to generate a secure reset link valid for 15 minutes.</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <Input type="email" placeholder="Email address" value={email} onChange={(event) => setEmail(event.target.value)} required />
          {error ? <Alert variant="error">{error}</Alert> : null}
          {message ? <Alert variant="success">{message}</Alert> : null}
          {resetLink ? (
            <Alert>
              Development reset link:{" "}
              <a href={resetLink} className="break-all text-accent hover:underline">
                {resetLink}
              </a>
            </Alert>
          ) : null}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Generating..." : "Generate reset link"}
          </Button>
        </form>

        <p className="mt-6 text-sm text-slate-300">
          Back to{" "}
          <Link href="/login" className="text-accent hover:underline">
            login
          </Link>
        </p>
      </Card>
    </div>
  );
}
