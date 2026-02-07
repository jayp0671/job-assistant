"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getProfile, listJobs } from "@/lib/api";

export default function DashboardPage() {
  const [profile, setProfile] = useState<any>(null);
  const [jobs, setJobs] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const p = await getProfile();
      setProfile(p?.data ?? null);
      const j = await listJobs();
      setJobs(Array.isArray(j) ? j : []);
    })();
  }, []);

  return (
    <div className="min-h-screen bg-[#0b0b0b] text-white p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-semibold">Dashboard</h1>
          <Link
            href="/onboarding"
            className="px-5 py-2 rounded-full bg-white text-black hover:bg-white/90 transition"
          >
            Edit Preferences
          </Link>

          <Link href="/autofill" className="px-5 py-2 rounded-full border border-white/20 hover:border-white/50">
  Autofill
</Link>

          <Link
  href="/analyze"
  className="px-5 py-2 rounded-full bg-white text-black hover:bg-white/90 transition"
>
  New Analysis
</Link>

        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <div className="text-white/70 mb-2">Profile snapshot</div>
          <pre className="text-xs text-white/80 overflow-auto">
            {JSON.stringify(profile, null, 2)}
          </pre>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <div className="text-white/70 mb-3">Jobs</div>
          {jobs.length === 0 ? (
            <div className="text-white/60">No jobs yet. (Next: add /analyze flow)</div>
          ) : (
            <ul className="space-y-2">
              {jobs.map((j) => (
                <li key={j.id} className="flex items-center justify-between border-b border-white/10 py-2">
  <div>
    <div className="font-medium">{j.title || "Untitled Role"}</div>
    <div className="text-white/60 text-sm">{j.company || "Unknown Company"}</div>
  </div>

  <div className="flex items-center gap-3">
    <div className="text-white/70 text-sm">{j.status}</div>
    <Link
      href={`/job/${j.id}`}
      className="px-4 py-2 rounded-full border border-white/20 hover:border-white/50 text-sm"
    >
      Open
    </Link>
  </div>
</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
