"use client";

import { Camera, Save, User } from "lucide-react";
import { useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";

export default function ProfilePage() {
  const { data: session } = useSession();
  const fileRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Form fields
  const [name, setName] = useState("");
  const [universityId, setUniversityId] = useState("");
  const [profilePic, setProfilePic] = useState("");
  const [totalSemesters, setTotalSemesters] = useState(0);
  const [currentSemester, setCurrentSemester] = useState(0);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((data) => {
        setProfile(data);
        setName(data.name || "");
        setUniversityId(data.universityId || "");
        setProfilePic(data.profilePic || "");
        setTotalSemesters(data.totalSemesters || 0);
        setCurrentSemester(data.currentSemester || 0);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function handlePicUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/materials/upload", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    if (res.ok) {
      setProfilePic(data.url);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        universityId,
        profilePic,
        totalSemesters,
        currentSemester,
      }),
    });

    setSaving(false);
    if (res.ok) {
      setSuccess("Profile updated successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } else {
      setError("Could not update profile");
    }
  }

  if (loading) return <Card className="p-6 text-sm text-slate-300">Loading profile...</Card>;

  const isStudent = session?.user?.role === "student";
  const isExtended = currentSemester > totalSemesters && totalSemesters > 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Profile"
        description="Manage your personal information"
        icon={<User className="h-5 w-5" />}
      />

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile Picture */}
        <Card className="p-6">
          <h2 className="mb-4 text-lg font-semibold">Photo</h2>
          <div className="flex items-center gap-5">
            <div className="relative">
              {profilePic ? (
                <img
                  src={profilePic}
                  alt="Profile"
                  className="h-20 w-20 rounded-2xl object-cover border border-white/10"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white/10 text-slate-400">
                  <User className="h-8 w-8" />
                </div>
              )}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="absolute -bottom-2 -right-2 rounded-full bg-accent p-1.5 text-slate-950 hover:bg-accent/80 transition"
              >
                <Camera className="h-3.5 w-3.5" />
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handlePicUpload}
                className="hidden"
              />
            </div>
            <div>
              <p className="font-medium">{name || profile?.name}</p>
              <p className="text-xs text-muted">{profile?.email}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.24em] text-accent">{profile?.role}</p>
            </div>
          </div>
        </Card>

        {/* Personal Info */}
        <Card className="p-6">
          <h2 className="mb-4 text-lg font-semibold">Personal Information</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs text-slate-400">Full Name</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-slate-400">University ID</label>
              <Input
                value={universityId}
                onChange={(e) => setUniversityId(e.target.value)}
                placeholder="e.g. STU-2024-001"
              />
            </div>
          </div>
        </Card>

        {/* Semester Info (student only) */}
        {isStudent && (
          <Card className="p-6">
            <h2 className="mb-4 text-lg font-semibold">Semester Information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs text-slate-400">Total Semesters in Program</label>
                <Select
                  value={String(totalSemesters)}
                  onChange={(e) => setTotalSemesters(Number(e.target.value))}
                >
                  <option value="0">Select...</option>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={String(n)}>
                      {n} semester{n > 1 ? "s" : ""}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-slate-400">Current Semester</label>
                <Select
                  value={String(currentSemester)}
                  onChange={(e) => setCurrentSemester(Number(e.target.value))}
                >
                  <option value="0">Select...</option>
                  {Array.from({ length: Math.max(totalSemesters, currentSemester, 12) }, (_, i) => i + 1).map(
                    (n) => (
                      <option key={n} value={String(n)}>
                        Semester {n}
                      </option>
                    )
                  )}
                </Select>
              </div>
            </div>

            {/* Semester Progress Display */}
            {totalSemesters > 0 && currentSemester > 0 && (
              <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center gap-3">
                  <span
                    className={`text-2xl font-bold ${
                      isExtended ? "text-orange-400" : "text-accent"
                    }`}
                  >
                    {currentSemester}/{totalSemesters}
                  </span>
                  <div>
                    <p className="text-sm font-medium">
                      Semester progress
                    </p>
                    {isExtended && (
                      <p className="text-xs text-orange-400">
                        Extended — you&apos;ve exceeded the planned duration
                      </p>
                    )}
                    {!isExtended && currentSemester === totalSemesters && (
                      <p className="text-xs text-green-400">Final semester!</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </Card>
        )}

        {error && <Alert variant="error">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}

        <Button type="submit" disabled={saving} className="gap-2">
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Profile"}
        </Button>
      </form>
    </div>
  );
}
