"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PasswordInput } from "@/components/ui/password-input";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    const response = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password, confirmPassword })
    });

    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(data.error || "Could not reset password");
      return;
    }

    setMessage(data.message);
    setTimeout(() => router.push("/login"), 1200);
  }

  return (
    <div className="page-shell flex min-h-screen items-center justify-center">
      <Card className="w-full max-w-md p-8">
        <p className="mb-2 text-xs uppercase tracking-[0.3em] text-accent">Set a new password</p>
        <h1 className="text-3xl font-semibold">Reset password</h1>
        <p className="mt-2 text-sm text-slate-300">Choose a new password with at least 6 characters.</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <PasswordInput placeholder="New password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          <PasswordInput placeholder="Confirm new password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
          {!token ? <Alert variant="error">Reset token is missing or invalid.</Alert> : null}
          {error ? <Alert variant="error">{error}</Alert> : null}
          {message ? <Alert variant="success">{message}</Alert> : null}
          <Button type="submit" className="w-full" disabled={loading || !token}>
            {loading ? "Resetting..." : "Reset password"}
          </Button>
        </form>

        <p className="mt-6 text-sm text-slate-300">
          Return to{" "}
          <Link href="/login" className="text-accent hover:underline">
            login
          </Link>
        </p>
      </Card>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="page-shell flex min-h-screen items-center justify-center text-sm text-slate-300">Loading reset form...</div>}>
      <ResetPasswordContent />
    </Suspense>
  );
}
