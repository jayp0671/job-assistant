"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getProfile, listJobs } from "@/lib/api";
import { Card, Button, Badge, statusPill } from "@/components/ui";

export default function DashboardPage() {
  const [profile, setProfile] = useState<any>(null);
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const p = await getProfile();
        setProfile(p?.data ?? null);

        const j = await listJobs();
        setJobs(Array.isArray(j) ? j : []);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const counts = useMemo(() => {
    const base = {
      "Not Started": 0,
      "In Progress": 0,
      Submitted: 0,
      Interview: 0,
      Offer: 0,
      Rejected: 0,
    };

    for (const job of jobs) {
      const s = (job?.status || "").toString();
      if (base[s as keyof typeof base] !== undefined) {
        base[s as keyof typeof base] += 1;
      }
    }
    return base;
  }, [jobs]);

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-white/60 text-sm">AI-Powered Job Assistant</p>
          <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-white/60 mt-2">
            Track roles, run analyses, and keep everything organized.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href="/onboarding">
            <Button variant="secondary">Edit Preferences</Button>
          </Link>
          <Link href="/autofill">
            <Button variant="ghost">Autofill</Button>
          </Link>
          <Link href="/analyze">
            <Button>New Analysis</Button>
          </Link>
        </div>
      </div>

      {/* Stats strip */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-6 gap-3">
        {(
          [
            "Not Started",
            "In Progress",
            "Submitted",
            "Interview",
            "Offer",
            "Rejected",
          ] as const
        ).map((s) => (
          <Card key={s} className="p-4">
            <p className="text-xs text-white/60">{s}</p>
            <p className="mt-1 text-xl font-semibold">
              {loading ? "—" : counts[s]}
            </p>
          </Card>
        ))}
      </div>

      {/* Profile snapshot */}
      <Card className="mt-6 p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-white/70 mb-1">Profile snapshot</div>
            <div className="text-white/50 text-sm">
              Your saved preferences used for autofill + tailoring.
            </div>
          </div>
          <Badge className="bg-white/5 text-white/70">
            {profile ? "Loaded" : loading ? "Loading" : "Empty"}
          </Badge>
        </div>

        <div className="mt-4 rounded-2xl border border-white/10 bg-black/30 p-4 overflow-auto">
          <pre className="text-xs text-white/80">
            {loading ? "Loading profile..." : JSON.stringify(profile, null, 2)}
          </pre>
        </div>
      </Card>

      {/* Jobs */}
      <Card className="mt-6 p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-white/70">Jobs</div>
            <div className="text-white/50 text-sm mt-1">
              Saved roles you’re tracking in the dashboard.
            </div>
          </div>

          <Badge className="bg-white/5 text-white/70">
            {loading ? "Loading…" : `${jobs.length} total`}
          </Badge>
        </div>

        {loading ? (
          <div className="mt-6 text-white/60">Loading jobs…</div>
        ) : jobs.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <div className="text-white/80 font-medium">No jobs yet</div>
            <div className="text-white/60 mt-1">
              Start by running a JD analysis and saving it as a job entry.
            </div>
            <div className="mt-4">
              <Link href="/analyze">
                <Button>+ New Analysis</Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            {jobs.map((j) => (
              <Card
                key={j.id}
                className="p-5 hover:bg-white/[0.06] transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold leading-snug">
                      {j.title || "Untitled Role"}
                    </h3>
                    <p className="text-white/60 text-sm">
                      {j.company || "Unknown Company"}
                    </p>
                  </div>

                  <Badge className={statusPill(j.status)}>{j.status}</Badge>
                </div>

                {j.job_url ? (
                  <a
                    className="mt-3 inline-block text-sm text-indigo-300 hover:text-indigo-200"
                    href={j.job_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View posting →
                  </a>
                ) : null}

                <div className="mt-4 flex items-center gap-2">
                  <Link href={`/job/${j.id}`}>
                    <Button variant="secondary">Open</Button>
                  </Link>

                  {/* You can wire these later if you add edit/delete here */}
                  {/* <Button variant="ghost">Edit</Button> */}
                  {/* <Button variant="danger">Delete</Button> */}
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>
    </main>
  );
}
