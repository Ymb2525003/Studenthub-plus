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
import { Select } from "@/components/ui/select";

export default function RegisterPage() {
  const { status } = useSession();
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student"
  });
  const [message, setMessage] = useState("");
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
    setMessage("");
    setError("");

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });

    const data = await response.json();

    if (!response.ok) {
      setLoading(false);
      setError(data.error || "Could not create account");
      return;
    }

    setMessage("Account created. Signing you in...");
    await signIn("credentials", {
      email: form.email,
      password: form.password,
      redirect: false
    });
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="page-shell flex min-h-screen items-center justify-center">
      <Card className="w-full max-w-lg p-8">
        <p className="mb-2 text-xs uppercase tracking-[0.3em] text-accent">Create your workspace</p>
        <h1 className="text-3xl font-semibold">Register for StudentHub+</h1>
        <p className="mt-2 text-sm text-slate-300">Start with student access by default, or provision another role for demos and system setup.</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <Input placeholder="Full name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          <Input type="email" placeholder="Email address" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          <PasswordInput placeholder="Password (min 6 characters)" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
          <Select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
            <option value="student">Student</option>
            <option value="lecturer">Lecturer</option>
            <option value="counselor">Counselor</option>
          </Select>
          {error ? <Alert variant="error">{error}</Alert> : null}
          {message ? <Alert variant="success">{message}</Alert> : null}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Creating account..." : "Create account"}
          </Button>
        </form>

        <p className="mt-6 text-sm text-slate-300">
          Already have an account?{" "}
          <Link href="/login" className="text-accent hover:underline">
            Login here
          </Link>
        </p>
      </Card>
    </div>
  );
}
