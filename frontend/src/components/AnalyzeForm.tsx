"use client";

import { useMemo, useState } from "react";

export default function AnalyzeForm({
  onSubmit,
  loading,
}: {
  onSubmit: (args: { resume: File; jd_text?: string; jd_url?: string }) => void;
  loading: boolean;
}) {
  const [resume, setResume] = useState<File | null>(null);
  const [mode, setMode] = useState<"PASTE" | "URL">("PASTE");
  const [jdText, setJdText] = useState("");
  const [jdUrl, setJdUrl] = useState("");

  const canSubmit = useMemo(() => {
    if (!resume) return false;
    if (mode === "PASTE") return jdText.trim().length > 30;
    return jdUrl.trim().startsWith("http");
  }, [resume, mode, jdText, jdUrl]);

  const submit = () => {
    if (!resume) return;
    onSubmit({
      resume,
      jd_text: mode === "PASTE" ? jdText : undefined,
      jd_url: mode === "URL" ? jdUrl : undefined,
    });
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6 space-y-5">
      <div>
        <div className="text-white/70 text-sm mb-2">Resume (PDF)</div>
        <label className="block">
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setResume(e.target.files?.[0] ?? null)}
            className="block w-full text-sm text-white/70 file:mr-4 file:rounded-full file:border-0 file:bg-white file:px-4 file:py-2 file:text-black hover:file:bg-white/90"
          />
        </label>
        {resume ? (
          <div className="mt-2 text-xs text-white/60">
            Selected: <span className="text-white/80">{resume.name}</span>
          </div>
        ) : null}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setMode("PASTE")}
          className={`px-4 py-2 rounded-full border text-sm transition ${
            mode === "PASTE"
              ? "bg-white text-black border-white"
              : "bg-transparent text-white border-white/20 hover:border-white/50"
          }`}
        >
          Paste JD
        </button>
        <button
          type="button"
          onClick={() => setMode("URL")}
          className={`px-4 py-2 rounded-full border text-sm transition ${
            mode === "URL"
              ? "bg-white text-black border-white"
              : "bg-transparent text-white border-white/20 hover:border-white/50"
          }`}
        >
          JD URL
        </button>
      </div>

      {mode === "PASTE" ? (
        <div>
          <div className="text-white/70 text-sm mb-2">Job description</div>
          <textarea
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            rows={10}
            className="w-full rounded-2xl bg-black/30 border border-white/10 p-4 text-sm outline-none focus:border-white/30"
            placeholder="Paste the job description here…"
          />
          <div className="mt-2 text-xs text-white/60">
            Tip: paste responsibilities + requirements for best scoring.
          </div>
        </div>
      ) : (
        <div>
          <div className="text-white/70 text-sm mb-2">Job posting URL</div>
          <input
            value={jdUrl}
            onChange={(e) => setJdUrl(e.target.value)}
            className="w-full rounded-2xl bg-black/30 border border-white/10 p-4 text-sm outline-none focus:border-white/30"
            placeholder="https://company.com/jobs/…"
          />
          <div className="mt-2 text-xs text-white/60">
            We’ll scrape the posting text (tool-use requirement).
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={submit}
        disabled={!canSubmit || loading}
        className={`w-full px-6 py-3 rounded-2xl font-medium transition ${
          canSubmit && !loading
            ? "bg-white text-black hover:bg-white/90"
            : "bg-white/20 text-white/50 cursor-not-allowed"
        }`}
      >
        {loading ? "Analyzing…" : "Analyze Resume →"}
      </button>
    </div>
  );
}
