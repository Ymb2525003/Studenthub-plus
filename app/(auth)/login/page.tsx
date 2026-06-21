"use client";

import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";

export default function LoginPage() {
  const { status } = useSession();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/dashboard");
    }
  }, [router, status]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false
    });

    setLoading(false);

    if (result?.error) {
      setError("Invalid email or password");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="page-shell flex min-h-screen items-center justify-center">
      <Card className="w-full max-w-md p-8">
        <p className="mb-2 text-xs uppercase tracking-[0.3em] text-accent">Welcome back</p>
        <h1 className="text-3xl font-semibold">Login to StudentHub+</h1>
        <p className="mt-2 text-sm text-slate-300">Pick up your studies, reminders, and well-being check-ins in one place.</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <Input type="email" placeholder="Email address" value={email} onChange={(event) => setEmail(event.target.value)} required />
          <PasswordInput placeholder="Password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          {error ? <Alert variant="error">{error}</Alert> : null}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Signing in..." : "Login"}
          </Button>
        </form>

        <div className="mt-6 flex items-center justify-between text-sm text-slate-300">
          <Link href="/forgot-password" className="text-accent hover:underline">
            Forgot password?
          </Link>
          <Link href="/register" className="hover:text-white">
            Create account
          </Link>
        </div>
      </Card>
    </div>
  );
}
