"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getJob, patchJob, generateAnswer } from "@/lib/api";

const STATUSES = [
  "NOT_STARTED",
  "IN_PROGRESS",
  "SUBMITTED",
  "RESPONSE_RECEIVED",
  "INTERVIEW_REQUESTED",
  "ONSITE_OR_FINAL",
  "OFFER",
  "REJECTED",
  "ARCHIVED",
];

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <div className="text-white/70 text-sm mb-3">{title}</div>
      {children}
    </div>
  );
}

export default function JobDetailPage() {
  const params = useParams<{ id: string }>();
  const jobId = Number(params.id);

  const [job, setJob] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Tailored answers state (MUST be inside component)
  const [answerLoading, setAnswerLoading] = useState(false);
  const [answerObj, setAnswerObj] = useState<any>(null);
  const [answerDraft, setAnswerDraft] = useState("");

  const analysis = useMemo(() => {
    try {
      return job?.analysis_json ? JSON.parse(job.analysis_json) : null;
    } catch {
      return null;
    }
  }, [job]);

  useEffect(() => {
    (async () => {
      try {
        const j = await getJob(jobId);
        setJob(j);
      } catch (e: any) {
        setError(e?.message ?? "Failed to load job");
      }
    })();
  }, [jobId]);

  const save = async (updates: any) => {
    setSaving(true);
    setError(null);
    try {
      await patchJob(jobId, updates);
      const j = await getJob(jobId);
      setJob(j);
    } catch (e: any) {
      setError(e?.message ?? "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const ask = async (q: string) => {
    setAnswerLoading(true);
    setError(null);
    try {
      const out = await generateAnswer(jobId, q);
      setAnswerObj(out);
      setAnswerDraft(out?.answer ?? "");
      // backend appends to notes automatically, but we still let user save edited version too
      const j = await getJob(jobId);
      setJob(j);
    } catch (e: any) {
      setError(e?.message ?? "Failed to generate answer");
    } finally {
      setAnswerLoading(false);
    }
  };

  if (!job) {
    return (
      <div className="min-h-screen bg-[#0b0b0b] text-white p-8">
        <div className="max-w-5xl mx-auto">
          {error ? (
            <div className="text-red-300 whitespace-pre-wrap">{error}</div>
          ) : (
            <div className="text-white/70">Loading…</div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0b0b] text-white p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-white/60 text-sm">Application Tracker</div>
            <h1 className="text-3xl font-semibold mt-1">
              {job.title || "Untitled Role"}{" "}
              <span className="text-white/60 font-normal">
                {job.company ? `· ${job.company}` : ""}
              </span>
            </h1>
          </div>
          <div className="flex gap-2">
            <Link
              href="/dashboard"
              className="px-5 py-2 rounded-full border border-white/20 hover:border-white/50"
            >
              Dashboard
            </Link>
            <Link
              href="/analyze"
              className="px-5 py-2 rounded-full border border-white/20 hover:border-white/50"
            >
              New Analysis
            </Link>
          </div>
        </div>

        {error ? (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm whitespace-pre-wrap">
            {error}
          </div>
        ) : null}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <Card title="Job info">
            <div className="space-y-3">
              <input
                value={job.title ?? ""}
                onChange={(e) => setJob({ ...job, title: e.target.value })}
                className="w-full rounded-2xl bg-black/30 border border-white/10 p-3 text-sm outline-none focus:border-white/30"
                placeholder="Job title"
              />
              <input
                value={job.company ?? ""}
                onChange={(e) => setJob({ ...job, company: e.target.value })}
                className="w-full rounded-2xl bg-black/30 border border-white/10 p-3 text-sm outline-none focus:border-white/30"
                placeholder="Company"
              />
              <input
                value={job.job_url ?? ""}
                onChange={(e) => setJob({ ...job, job_url: e.target.value })}
                className="w-full rounded-2xl bg-black/30 border border-white/10 p-3 text-sm outline-none focus:border-white/30"
                placeholder="Job URL"
              />

              <div className="flex items-center gap-3">
                <div className="text-white/70 text-sm">Status</div>
                <select
                  value={job.status}
                  onChange={(e) => setJob({ ...job, status: e.target.value })}
                  className="rounded-xl bg-black/30 border border-white/10 p-2 text-sm outline-none focus:border-white/30"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() =>
                  save({
                    title: job.title,
                    company: job.company,
                    job_url: job.job_url,
                    status: job.status,
                  })
                }
                disabled={saving}
                className={`w-full px-5 py-3 rounded-2xl font-medium transition ${
                  saving ? "bg-white/20 text-white/50" : "bg-white text-black hover:bg-white/90"
                }`}
              >
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </Card>

          <Card title="Notes">
            <textarea
              value={job.notes ?? ""}
              onChange={(e) => setJob({ ...job, notes: e.target.value })}
              rows={10}
              className="w-full rounded-2xl bg-black/30 border border-white/10 p-4 text-sm outline-none focus:border-white/30"
              placeholder="Add notes about this application (recruiter, dates, interview prep, etc.)"
            />
            <button
              type="button"
              onClick={() => save({ notes: job.notes })}
              disabled={saving}
              className={`mt-3 w-full px-5 py-3 rounded-2xl font-medium transition ${
                saving ? "bg-white/20 text-white/50" : "bg-white text-black hover:bg-white/90"
              }`}
            >
              {saving ? "Saving…" : "Save notes"}
            </button>
          </Card>
        </div>

        <Card title="Tailored answers (AI co-pilot)">
          <div className="flex flex-wrap gap-2">
            {[
              "Why are you a good fit for this role?",
              "What is your biggest strength?",
              "Tell me about yourself.",
            ].map((q) => (
              <button
                key={q}
                onClick={() => ask(q)}
                disabled={answerLoading}
                className="px-4 py-2 rounded-full border border-white/20 hover:border-white/50 text-sm disabled:opacity-50"
              >
                {answerLoading ? "Generating…" : q}
              </button>
            ))}
          </div>

          {answerObj ? (
            <div className="mt-4 space-y-3">
              <div className="text-white/70 text-sm">Editable answer</div>
              <textarea
                value={answerDraft}
                onChange={(e) => setAnswerDraft(e.target.value)}
                rows={7}
                className="w-full rounded-2xl bg-black/30 border border-white/10 p-4 text-sm outline-none focus:border-white/30"
              />

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    save({
                      notes:
                        (job.notes ?? "") +
                        `\n\n---\nSaved Answer (${answerObj.question ?? "Question"}):\n${answerDraft}\n`,
                    })
                  }
                  disabled={saving || !answerDraft.trim()}
                  className="px-5 py-3 rounded-2xl bg-white text-black hover:bg-white/90 disabled:opacity-50"
                >
                  Save to Notes
                </button>

                <div className="text-xs text-white/50">
                  Confidence: {Math.round((answerObj.confidence ?? 0) * 100)}%
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-4 text-white/60 text-sm">
              Pick a question to generate a first draft. You can edit before saving (co-pilot UX).
            </div>
          )}
        </Card>

        <Card title="Analysis">
          {analysis ? (
            <div className="space-y-3">
              <div className="text-2xl font-semibold">Match score: {analysis.match_score}</div>
              <div className="text-white/80">{analysis.summary}</div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <div className="text-white/70 text-sm mb-2">Strengths</div>
                  <ul className="space-y-1 text-sm">
                    {(analysis.strengths ?? []).map((x: string, i: number) => (
                      <li key={i} className="text-white/90">
                        • {x}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <div className="text-white/70 text-sm mb-2">Missing keywords</div>
                  <div className="flex flex-wrap gap-2">
                    {(analysis.missing_keywords ?? []).map((k: string) => (
                      <span
                        key={k}
                        className="px-3 py-1 rounded-full border border-white/15 bg-black/20 text-sm"
                      >
                        {k}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-white/60">No analysis saved for this job yet.</div>
          )}
        </Card>

        <Card title="Job description">
          <pre className="text-xs text-white/80 whitespace-pre-wrap">{job.jd_text ?? "—"}</pre>
        </Card>
      </div>
    </div>
  );
}
