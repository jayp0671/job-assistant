"use client";

import { useState } from "react";
import Link from "next/link";
import AnalyzeForm from "@/components/AnalyzeForm";
import AnalyzeResult from "@/components/AnalyzeResult";
import { analyzeResume, createJob, fetchJdFromUrl } from "@/lib/api";

type AnalyzeArgs = {
  resume: File;
  jd_text?: string;
  jd_url?: string;
  // Optional if your AnalyzeForm later supports these
  title?: string;
  company?: string;
};

export default function AnalyzePage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (args: AnalyzeArgs) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // ---- 0) Decide JD source ----
      let jdText = (args.jd_text ?? "").trim();
      let titleGuess = "";
      let companyGuess = "";

      // If user provided URL but no JD text, fetch/scrape it.
      if (!jdText && args.jd_url?.trim()) {
        const fetched = await fetchJdFromUrl(args.jd_url.trim());
        jdText = (fetched?.jd_text ?? "").trim();
        titleGuess = (fetched?.title_guess ?? "").trim();
        companyGuess = (fetched?.company_guess ?? "").trim();

        if (!jdText) {
          throw new Error(
            "Could not extract job description from that URL. Try pasting JD text manually, or use a different posting link."
          );
        }
      }

      // ---- 1) Analyze (core requirement) ----
      // IMPORTANT: analyzeResume expects JD text, not just URL.
      const res = await analyzeResume({
        resume: args.resume,
        jd_text: jdText,
        jd_url: args.jd_url, // optional metadata if your backend accepts it
      });
      setResult(res);

      // ---- 2) Save to dashboard (nice-to-have) ----
      // IMPORTANT: never fail the analysis UI if saving breaks
      try {
        const title = (args.title ?? "").trim() || titleGuess || "New Job Analysis";
        const company = (args.company ?? "").trim() || companyGuess || null;

        await createJob({
          title,
          company,
          status: "IN_PROGRESS",
          jd_text: jdText || (args.jd_url ? `SOURCE_URL: ${args.jd_url}` : null),
          analysis_json: JSON.stringify(res),
        });
      } catch (saveErr: any) {
        console.warn("Job save failed:", saveErr?.message ?? saveErr);
        setError(
          "Analysis worked, but saving to Dashboard failed. Open DevTools → Network to see why POST /api/jobs failed."
        );
      }
    } catch (e: any) {
      setError(e?.message ?? "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0b0b] text-white p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-white/60 text-sm">AI Job Application Assistant</div>
            <h1 className="text-3xl font-semibold mt-1">Resume → JD Analysis</h1>
            <div className="text-white/50 text-sm mt-2">
              Tip: paste a JD, or drop a job URL and we’ll try to fetch the JD automatically.
            </div>
          </div>

          <div className="flex gap-2">
            <Link
              href="/dashboard"
              className="px-5 py-2 rounded-full border border-white/20 hover:border-white/50"
            >
              Dashboard
            </Link>
            <Link
              href="/autofill"
              className="px-5 py-2 rounded-full border border-white/20 hover:border-white/50"
            >
              Autofill
            </Link>
            <Link
              href="/onboarding"
              className="px-5 py-2 rounded-full border border-white/20 hover:border-white/50"
            >
              Preferences
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <AnalyzeForm onSubmit={run} loading={loading} />

          <div className="space-y-4">
            {error ? (
              <div className="rounded-3xl border border-red-500/30 bg-red-500/10 p-6">
                <div className="font-medium">{result ? "Notice" : "Error"}</div>
                <div className="text-white/70 mt-2 text-sm whitespace-pre-wrap">{error}</div>
              </div>
            ) : null}

            {result ? (
              <AnalyzeResult result={result} />
            ) : (
              <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-white/70">
                Upload a resume + provide a job description (or URL) to see a score, gaps, and fixes.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
