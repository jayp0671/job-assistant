"use client";

import { useState } from "react";

type SubmitArgs = {
  resume: File;
  jd_text?: string;
  jd_url?: string;
  title?: string;
  company?: string;
};

export default function AnalyzeForm({
  onSubmit,
  loading,
}: {
  onSubmit: (args: SubmitArgs) => Promise<void>;
  loading: boolean;
}) {
  const [resume, setResume] = useState<File | null>(null);
  const [jdText, setJdText] = useState("");
  const [jdUrl, setJdUrl] = useState("");
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");

  const canSubmit = !!resume && (!!jdText.trim() || !!jdUrl.trim()) && !loading;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resume) return;

    await onSubmit({
      resume,
      jd_text: jdText.trim() ? jdText : undefined,
      jd_url: jdUrl.trim() ? jdUrl : undefined,
      title: title.trim() ? title : undefined,
      company: company.trim() ? company : undefined,
    });
  };

  return (
    <form onSubmit={submit} className="rounded-3xl border border-white/10 bg-white/5 p-6 space-y-4">
      <div className="text-white/70 text-sm">Job details (optional, but helps dashboard)</div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Job title (e.g., AI Engineer)"
          className="w-full rounded-2xl bg-black/30 border border-white/10 p-3 text-sm outline-none focus:border-white/30"
        />
        <input
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="Company (e.g., New York Life)"
          className="w-full rounded-2xl bg-black/30 border border-white/10 p-3 text-sm outline-none focus:border-white/30"
        />
      </div>

      <div className="text-white/70 text-sm pt-2">Resume (PDF)</div>
      <input
        type="file"
        accept="application/pdf"
        onChange={(e) => setResume(e.target.files?.[0] ?? null)}
        className="block w-full text-sm text-white/70 file:mr-4 file:py-2 file:px-4 file:rounded-full
                   file:border-0 file:text-sm file:font-semibold file:bg-white file:text-black hover:file:bg-white/90"
      />

      <div className="text-white/70 text-sm pt-2">Job description</div>
      <textarea
        value={jdText}
        onChange={(e) => setJdText(e.target.value)}
        placeholder="Paste the job description text here (best for accuracy)."
        rows={8}
        className="w-full rounded-2xl bg-black/30 border border-white/10 p-3 text-sm outline-none focus:border-white/30"
      />

      <input
        value={jdUrl}
        onChange={(e) => setJdUrl(e.target.value)}
        placeholder="Or paste a job posting URL (optional; some sites block scraping)"
        className="w-full rounded-2xl bg-black/30 border border-white/10 p-3 text-sm outline-none focus:border-white/30"
      />

      <button
        type="submit"
        disabled={!canSubmit}
        className={`w-full px-5 py-3 rounded-2xl font-medium transition ${
          canSubmit ? "bg-white text-black hover:bg-white/90" : "bg-white/20 text-white/50 cursor-not-allowed"
        }`}
      >
        {loading ? "Analyzing…" : "Analyze"}
      </button>

      <div className="text-xs text-white/50">
        Tip: For your submission demo, paste JD text for the most reliable score. URL scraping is best-effort.
      </div>
    </form>
  );
}
