"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";

export default function AdminPage() {
  const { data: session } = useSession();
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    if (session?.user?.role === "admin") {
      fetch("/api/admin/users")
        .then((response) => response.json())
        .then((data) => setUsers(Array.isArray(data) ? data : []));
    }
  }, [session?.user?.role]);

  if (session?.user?.role !== "admin") {
    return <Card className="p-6 text-sm text-slate-300">Admin access only.</Card>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="System users"
        description="Review registered accounts and role assignments for demo and governance purposes."
      />
      <Card className="p-6">
        <div className="space-y-3">
          {users.length ? (
            users.map((user) => (
              <div key={user._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
                  <p className="font-medium">{user.name}</p>
                  <p className="text-xs uppercase tracking-[0.24em] text-accent">{user.role}</p>
                </div>
                <p className="mt-1 text-sm text-slate-300">{user.email}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-300">No users found.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
