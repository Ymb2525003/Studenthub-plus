"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";

export default function InvitationsPage() {
  const { data: session } = useSession();
  const [invitations, setInvitations] = useState<any[]>([]);
  const [form, setForm] = useState({ invitedEmail: "", role: "lecturer" });
  const [error, setError] = useState("");

  async function loadData() {
    const response = await fetch("/api/invitations");
    const data = await response.json();
    setInvitations(Array.isArray(data) ? data : []);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const response = await fetch("/api/invitations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Could not send invitation");
      return;
    }

    setForm({ invitedEmail: "", role: "lecturer" });
    loadData();
  }

  async function acceptInvitation(id: string) {
    await fetch(`/api/invitations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "accepted" })
    });
    loadData();
  }

  const isStudent = session?.user?.role === "student";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Collaboration"
        title="Manage support invites"
        description="Students can invite a lecturer or counselor, while invited staff can accept and start viewing approved insights."
      />

      <div className="grid gap-6 lg:grid-cols-[420px,1fr]">
        <Card className="p-6">
          <h2 className="text-xl font-semibold">{isStudent ? "Send invitation" : "Invitation access"}</h2>
          {isStudent ? (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <Input
                type="email"
                placeholder="Invitee email"
                value={form.invitedEmail}
                onChange={(event) => setForm({ ...form, invitedEmail: event.target.value })}
                required
              />
              <Select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
                <option value="lecturer">Lecturer</option>
                <option value="counselor">Counselor</option>
              </Select>
              {error ? <Alert variant="error">{error}</Alert> : null}
              <Button type="submit">Send invite</Button>
            </form>
          ) : (
            <p className="mt-5 text-sm leading-6 text-slate-300">
              Accept invitations below to link to a student profile for progress or trend visibility.
            </p>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-semibold">Invitation list</h2>
          <div className="mt-5 space-y-3">
            {invitations.length ? (
              invitations.map((invitation) => (
                <div
                  key={invitation._id}
                  className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <p className="font-medium">{isStudent ? invitation.invitedEmail : invitation.role}</p>
                    <p className="text-sm capitalize text-slate-300">
                      {isStudent ? invitation.role : invitation.status} {isStudent ? `• ${invitation.status}` : ""}
                    </p>
                  </div>
                  {!isStudent && invitation.status !== "accepted" ? (
                    <Button variant="secondary" onClick={() => acceptInvitation(invitation._id)}>
                      Accept
                    </Button>
                  ) : null}
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-300">No invitations yet.</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
