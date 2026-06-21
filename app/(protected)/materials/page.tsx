"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function MaterialsRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace("/semesters"); }, [router]);
  return <p className="p-8 text-sm text-slate-300">Redirecting to semesters...</p>;
}
