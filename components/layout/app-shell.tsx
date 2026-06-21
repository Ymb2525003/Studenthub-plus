"use client";

import { BookOpen, BrainCircuit, CalendarClock, ClipboardList, HeartPulse, LayoutDashboard, LifeBuoy, LogOut, MessageSquare, NotebookPen, ShieldCheck, Sparkles, User, Users } from "lucide-react";
import Link from "next/link";
import type { Route } from "next";
import { signOut, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const studentNav: Array<{ href: Route; label: string; icon: typeof LayoutDashboard }> = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/semesters", label: "Semesters", icon: CalendarClock },
  { href: "/tasks", label: "Tasks", icon: ClipboardList },
  { href: "/ai", label: "AI Assistant", icon: BrainCircuit },
  { href: "/journal", label: "Journal", icon: Sparkles },
  { href: "/coping", label: "Coping", icon: HeartPulse },
  { href: "/support" as Route, label: "Support", icon: LifeBuoy },
  { href: "/reminders", label: "Reminders", icon: CalendarClock },
  { href: "/feedback", label: "Feedback", icon: MessageSquare },
  { href: "/invitations", label: "Invitations", icon: ShieldCheck },
  { href: "/profile", label: "Profile", icon: User }
];

const lecturerNav: Array<{ href: Route; label: string; icon: typeof LayoutDashboard }> = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/students", label: "Students", icon: Users },
  { href: "/invitations", label: "Invitations", icon: ShieldCheck },
  { href: "/profile", label: "Profile", icon: User }
];

const counselorNav: Array<{ href: Route; label: string; icon: typeof LayoutDashboard }> = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/students", label: "Students", icon: Users },
  { href: "/invitations", label: "Invitations", icon: ShieldCheck },
  { href: "/profile", label: "Profile", icon: User }
];

function getNavForRole(role?: string) {
  switch (role) {
    case "lecturer": return lecturerNav;
    case "counselor": return counselorNav;
    case "admin": return [{ href: "/dashboard" as Route, label: "Dashboard", icon: LayoutDashboard }];
    default: return studentNav;
  }
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <div className="min-h-screen">
      <div className="page-shell grid gap-6 lg:grid-cols-[260px,1fr]">
        <aside className="glass rounded-3xl border border-white/10 p-5 shadow-glow">
          <Link href="/" className="mb-8 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent text-slate-950">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-lg font-semibold">StudentHub+</p>
              <p className="text-xs text-muted">Academic + well-being OS</p>
            </div>
          </Link>

          <div className="mb-6 rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-sm font-semibold">{session?.user?.name}</p>
            <p className="text-xs uppercase tracking-[0.24em] text-accent">{session?.user?.role}</p>
          </div>

          <nav className="space-y-1.5">
            {getNavForRole(session?.user?.role).map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition",
                    isActive ? "bg-accent text-slate-950" : "text-slate-200 hover:bg-white/5"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
            {session?.user?.role === "admin" && (
              <Link
                href="/admin"
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition",
                  pathname === "/admin" ? "bg-accent text-slate-950" : "text-slate-200 hover:bg-white/5"
                )}
              >
                <ShieldCheck className="h-4 w-4" />
                Admin
              </Link>
            )}
          </nav>

          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm hover:bg-white/10"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </aside>

        <main className="space-y-6">{children}</main>
      </div>
    </div>
  );
}
