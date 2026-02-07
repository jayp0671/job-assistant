"use client";

function ScoreRing({ score }: { score: number }) {
  const pct = Math.max(0, Math.min(100, score));
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6 flex items-center gap-6">
      <div className="w-20 h-20 rounded-full border border-white/20 flex items-center justify-center">
        <div className="text-2xl font-semibold">{pct}</div>
      </div>
      <div>
        <div className="text-white/70 text-sm">Match score</div>
        <div className="text-white/90 text-lg font-medium">
          {pct >= 80 ? "Strong match" : pct >= 60 ? "Good match" : "Needs work"}
        </div>
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <div className="text-white/70 text-sm mb-3">{title}</div>
      {children}
    </div>
  );
}

export default function AnalyzeResult({ result }: { result: any }) {
  return (
    <div className="space-y-6">
      <ScoreRing score={result?.match_score ?? 0} />

      <Card title="Summary">
        <p className="text-white/90 leading-relaxed">{result?.summary ?? "—"}</p>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card title="Strengths">
          <ul className="space-y-2 text-white/90 text-sm">
            {(result?.strengths ?? []).map((s: string, i: number) => (
              <li key={i} className="border-b border-white/10 pb-2 last:border-0">
                {s}
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Missing keywords">
          <div className="flex flex-wrap gap-2">
            {(result?.missing_keywords ?? []).map((k: string) => (
              <span
                key={k}
                className="px-3 py-1 rounded-full border border-white/15 bg-black/20 text-sm"
              >
                {k}
              </span>
            ))}
          </div>
        </Card>
      </div>

      <Card title="Gaps & fixes">
        <div className="space-y-3">
          {(result?.gaps ?? []).map((g: any, i: number) => (
            <div key={i} className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <div className="text-white/90 font-medium">{g.gap}</div>
              <div className="text-white/70 text-sm mt-1">{g.fix}</div>
              {g.priority ? (
                <div className="text-xs text-white/50 mt-2">Priority: {g.priority}</div>
              ) : null}
            </div>
          ))}
        </div>
      </Card>

      <Card title="ATS risks">
        <ul className="space-y-2 text-white/90 text-sm">
          {(result?.ats_risks ?? []).map((r: string, i: number) => (
            <li key={i} className="border-b border-white/10 pb-2 last:border-0">
              {r}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
