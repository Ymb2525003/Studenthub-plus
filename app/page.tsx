import { ArrowRight, BookText, BrainCircuit, HeartPulse, ShieldCheck } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const features = [
  {
    title: "Academic control center",
    description: "Organize semesters, subjects, materials, and reminders in one streamlined workspace.",
    icon: BookText
  },
  {
    title: "AI study assistant",
    description: "Summarize dense notes, explain difficult concepts, and generate quick quiz prompts on demand.",
    icon: BrainCircuit
  },
  {
    title: "Well-being tracking",
    description: "Capture how you feel, reflect through journaling, and surface patterns that support healthier habits.",
    icon: HeartPulse
  },
  {
    title: "Role-based collaboration",
    description: "Students, lecturers, counselors, and admins each get the views they need without extra noise.",
    icon: ShieldCheck
  }
];

export default function LandingPage() {
  return (
    <div className="page-shell">
      <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/40 px-6 py-16 shadow-glow sm:px-10 lg:px-14">
        <div className="absolute right-8 top-8 h-40 w-40 rounded-full bg-accent/20 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-56 w-56 rounded-full bg-sky-500/20 blur-3xl" />

        <div className="relative grid items-center gap-12 lg:grid-cols-[1.1fr,0.9fr]">
          <div className="space-y-6">
            <Badge>Built for modern university life</Badge>
            <h1 className="max-w-3xl text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">
              StudentHub+ unifies study momentum and emotional well-being.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
              A polished full-stack platform for planning your semester, tracking progress, journaling how you feel,
              and getting AI support when coursework gets heavy.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/register">
                <Button className="gap-2 px-5 py-3 text-base">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="secondary" className="px-5 py-3 text-base">
                  Login
                </Button>
              </Link>
            </div>
          </div>

          <Card className="grid-fade grid gap-4 p-6">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-accent/20 text-accent">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="mb-1 text-lg font-medium">{feature.title}</p>
                  <p className="text-sm leading-6 text-slate-300">{feature.description}</p>
                </div>
              );
            })}
          </Card>
        </div>
      </div>
    </div>
  );
}
