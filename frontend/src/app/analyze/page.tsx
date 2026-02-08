"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import AnalyzeForm from "@/components/AnalyzeForm";
import AnalyzeResult from "@/components/AnalyzeResult";
import { analyzeResume, createJob, fetchJdFromUrl } from "@/lib/api";
import { Card, Button, Badge, statusPill } from "@/components/ui";

type AnalyzeArgs = {
  resume: File;
  jd_text?: string;
  jd_url?: string;
  title?: string;
  company?: string;
};

type FitReport = {
  fit_score: number;
  summary: string;
  strengths: Array<{
    title: string;
    evidence: Array<{ source: "resume" | "job_description"; quote: string; reason: string }>;
  }>;
  gaps: Array<{
    title: string;
    impact: "low" | "medium" | "high";
    evidence_from_jd: Array<{ source: "job_description"; quote: string; reason: string }>;
    fix: string;
  }>;
  recommended_edits: {
    bullet_rewrites: string[];
    keywords_to_add: string[];
    sections_to_update: string[];
  };
  ats_keywords: string[];
};

async function callFitReport(payload: {
  resume_text: string;
  job_description_text: string;
  target_role?: string;
}): Promise<FitReport> {
  const res = await fetch("http://127.0.0.1:8000/ai/fit_report", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.detail || "AI Fit Report failed");
  }

  return res.json();
}

function impactBadge(impact: string) {
  if (impact === "high") return "bg-rose-500/15 text-rose-200 border-rose-500/30";
  if (impact === "medium") return "bg-amber-500/15 text-amber-200 border-amber-500/30";
  return "bg-emerald-500/15 text-emerald-200 border-emerald-500/30";
}

function scoreClass(score: number) {
  if (score >= 80) return "bg-emerald-500/15 text-emerald-200 border-emerald-500/30";
  if (score >= 60) return "bg-amber-500/15 text-amber-200 border-amber-500/30";
  return "bg-rose-500/15 text-rose-200 border-rose-500/30";
}

function copy(text: string) {
  if (text) navigator.clipboard.writeText(text);
}

export default function AnalyzePage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);       // v1
  const [fitReport, setFitReport] = useState<FitReport | null>(null); // v2
  const [error, setError] = useState<string | null>(null);

  const run = async (args: AnalyzeArgs) => {
    setLoading(true);
    setError(null);
    setResult(null);
    setFitReport(null);

    try {
      let jdText = (args.jd_text ?? "").trim();
      let titleGuess = "";
      let companyGuess = "";

      if (!jdText && args.jd_url?.trim()) {
        const fetched = await fetchJdFromUrl(args.jd_url.trim());
        jdText = fetched?.jd_text?.trim() ?? "";
        titleGuess = fetched?.title_guess ?? "";
        companyGuess = fetched?.company_guess ?? "";
      }

      if (!jdText) throw new Error("Job description required.");

      // v1 analysis
      const res = await analyzeResume({
        resume: args.resume,
        jd_text: jdText,
        jd_url: args.jd_url,
      });
      setResult(res);

      const resumeText = res?.resume_text ?? "";
      const jdUsed = res?.jd_text_used ?? jdText;

      if (resumeText && jdUsed) {
        const report = await callFitReport({
          resume_text: resumeText,
          job_description_text: jdUsed,
          target_role: args.title || titleGuess || undefined,
        });
        setFitReport(report);

        // Save job WITH AI
        await createJob({
          title: args.title || titleGuess || "New Job Analysis",
          company: args.company || companyGuess || null,
          status: "IN_PROGRESS",
          jd_text: jdUsed,
          analysis_json: JSON.stringify({
            analyze_result: res,
            ai_fit_report: report,
          }),
        });
      }
    } catch (e: any) {
      setError(e.message ?? "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const bullets = useMemo(
    () => fitReport?.recommended_edits?.bullet_rewrites?.join("\n") ?? "",
    [fitReport]
  );

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      {/* Header */}
      <div className="flex justify-between items-end mb-6">
        <div>
          <p className="text-white/60 text-sm">AI Job Application Assistant</p>
          <h1 className="text-3xl font-semibold mt-1">Resume → JD Analysis</h1>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard"><Button variant="ghost">Dashboard</Button></Link>
          <Link href="/autofill"><Button variant="ghost">Autofill</Button></Link>
          <Link href="/onboarding"><Button variant="secondary">Preferences</Button></Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5">
          <AnalyzeForm onSubmit={run} loading={loading} />
        </Card>

        <div className="space-y-4">
          {error && (
            <Card className="p-5 border border-rose-500/30 bg-rose-500/10">
              {error}
            </Card>
          )}

          {/* v2 ONLY */}
          {fitReport && (
            <Card className="p-0 overflow-hidden">
              <div className="p-5 border-b border-white/10 flex justify-between">
                <div>
                  <div className="text-white/70 text-sm">AI Fit Report</div>
                  <div className="text-white/50 text-xs mt-1">
                    JD-grounded insights only
                  </div>
                </div>
                <Badge className={scoreClass(fitReport.fit_score)}>
                  {fitReport.fit_score}/100
                </Badge>
              </div>

              <div className="p-5 space-y-4">
                <div>{fitReport.summary}</div>

                <div>
                  <div className="text-white/70 text-sm mb-2">Strengths</div>
                  {fitReport.strengths.map((s, i) => (
                    <Card key={i} className="p-4 bg-white/[0.03] mb-2">
                      <div className="font-medium">{s.title}</div>
                      {s.evidence.map((e, j) => (
                        <div key={j} className="text-sm mt-2">
                          <Badge className={statusPill("In Progress")}>{e.source}</Badge>
                          <div className="mt-1">“{e.quote}”</div>
                        </div>
                      ))}
                    </Card>
                  ))}
                </div>

                <div>
                  <div className="text-white/70 text-sm mb-2">Gaps + fixes</div>
                  {fitReport.gaps.map((g, i) => (
                    <Card key={i} className="p-4 bg-white/[0.03] mb-2">
                      <div className="flex justify-between">
                        <div className="font-medium">{g.title}</div>
                        <Badge className={impactBadge(g.impact)}>{g.impact}</Badge>
                      </div>
                      <div className="mt-2 text-sm">{g.fix}</div>
                    </Card>
                  ))}
                </div>

                <Card className="p-4 bg-white/[0.03]">
                  <div className="flex justify-between mb-2">
                    <div className="text-sm text-white/70">Bullet rewrites</div>
                    <Button variant="ghost" onClick={() => copy(bullets)}>Copy</Button>
                  </div>
                  <pre className="text-sm whitespace-pre-wrap">{bullets}</pre>
                </Card>
              </div>
            </Card>
          )}

          {/* v1 fallback ONLY if AI failed */}
          {!fitReport && result && (
            <AnalyzeResult result={result} />
          )}
        </div>
      </div>
    </main>
  );
}
