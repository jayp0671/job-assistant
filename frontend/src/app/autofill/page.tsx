"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getProfile, saveProfile } from "@/lib/api";

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <div className="text-white/70 text-sm mb-3">{title}</div>
      {children}
    </div>
  );
}

function ChipList({ items }: { items: string[] }) {
  if (!items?.length) return <div className="text-white/50 text-sm">—</div>;
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((x) => (
        <span key={x} className="px-3 py-1 rounded-full border border-white/15 bg-black/20 text-sm">
          {x}
        </span>
      ))}
    </div>
  );
}

function CopyRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 900);
  };

  return (
    <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 py-3 border-b border-white/10 last:border-b-0">
      <div className="w-full md:w-56 text-white/60 text-sm">{label}</div>
      <div className="flex-1">
        <div className="rounded-2xl bg-black/30 border border-white/10 px-4 py-3 text-sm break-words">
          {value || <span className="text-white/40">—</span>}
        </div>
      </div>
      <button
        onClick={copy}
        disabled={!value}
        className="px-4 py-2 rounded-full border border-white/20 hover:border-white/50 text-sm disabled:opacity-40"
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

export default function AutofillPage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Personal info we add on this page (stored into same profile JSON)
  const [personal, setPersonal] = useState({
    fullName: "",
    email: "",
    phone: "",
    linkedin: "",
    portfolio: "",
  });

  // Demo application form state
  const [demo, setDemo] = useState({
    fullName: "",
    email: "",
    phone: "",
    linkedin: "",
    portfolio: "",
    desiredRoles: "",
    locations: "",
    skills: "",
    minSalary: "",
  });

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await getProfile();
        const data = res?.data ?? null;
        setProfile(data);

        // hydrate personal info if already saved
        setPersonal({
          fullName: data?.personal?.fullName ?? "",
          email: data?.personal?.email ?? "",
          phone: data?.personal?.phone ?? "",
          linkedin: data?.personal?.linkedin ?? "",
          portfolio: data?.personal?.portfolio ?? "",
        });
      } catch (e: any) {
        setError(e?.message ?? "Failed to load profile");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const pref = useMemo(() => {
    if (!profile) return null;
    return {
      values: profile.values ?? [],
      roles: profile.roles ?? [],
      specializations: profile.specializations ?? [],
      locations: profile.locations ?? [],
      levels: profile.levels ?? [],
      leadershipPreference: profile.leadershipPreference ?? "NO_PREFERENCE",
      companySizes: profile.companySizes ?? [],
      industriesLike: profile.industriesLike ?? [],
      industriesAvoid: profile.industriesAvoid ?? [],
      skills: profile.skills ?? [],
      skillsAvoid: profile.skillsAvoid ?? [],
      minSalaryUsd: profile.minSalaryUsd ?? null,
      jobSearchStatus: profile.jobSearchStatus ?? "",
    };
  }, [profile]);

  const copyPackText = useMemo(() => {
    if (!pref) return "";
    const lines = [
      "=== Job Application Autofill Pack ===",
      "",
      `Full Name: ${personal.fullName || ""}`,
      `Email: ${personal.email || ""}`,
      `Phone: ${personal.phone || ""}`,
      `LinkedIn: ${personal.linkedin || ""}`,
      `Portfolio: ${personal.portfolio || ""}`,
      "",
      `Values: ${(pref.values || []).join(", ")}`,
      `Roles: ${(pref.roles || []).join(", ")}`,
      `Specializations: ${(pref.specializations || []).join(", ")}`,
      `Locations: ${(pref.locations || []).join(", ")}`,
      `Levels: ${(pref.levels || []).join(", ")}`,
      `Job Search Status: ${pref.jobSearchStatus || ""}`,
      `Company Sizes: ${(pref.companySizes || []).join(", ")}`,
      `Industries Like: ${(pref.industriesLike || []).join(", ")}`,
      `Industries Avoid: ${(pref.industriesAvoid || []).join(", ")}`,
      `Skills: ${(pref.skills || []).join(", ")}`,
      `Skills Avoid: ${(pref.skillsAvoid || []).join(", ")}`,
      `Min Salary (USD): ${pref.minSalaryUsd ?? ""}`,
    ];
    return lines.join("\n");
  }, [pref, personal]);

  const copyAll = async () => {
    if (!copyPackText) return;
    await navigator.clipboard.writeText(copyPackText);
    alert("Copied full autofill pack to clipboard.");
  };

  const exportJson = () => {
    if (!profile) return;
    const blob = new Blob([JSON.stringify(profile, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "job-assistant-profile.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const savePersonal = async () => {
    if (!profile) return;
    setSaving(true);
    setError(null);
    try {
      const updated = { ...profile, personal: { ...personal } };
      await saveProfile(updated);
      setProfile(updated);
    } catch (e: any) {
      setError(e?.message ?? "Failed to save personal info");
    } finally {
      setSaving(false);
    }
  };

  const autofillDemo = () => {
    if (!pref) return;
    setDemo({
      fullName: personal.fullName || "",
      email: personal.email || "",
      phone: personal.phone || "",
      linkedin: personal.linkedin || "",
      portfolio: personal.portfolio || "",
      desiredRoles: (pref.roles || []).join(", "),
      locations: (pref.locations || []).join(", "),
      skills: (pref.skills || []).join(", "),
      minSalary: pref.minSalaryUsd ? String(pref.minSalaryUsd) : "",
    });
  };

  return (
    <div className="min-h-screen bg-[#0b0b0b] text-white p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-white/60 text-sm">Autofill Agent (Web App MVP)</div>
            <h1 className="text-3xl font-semibold mt-1">Autofill Pack</h1>
            <div className="text-white/60 text-sm mt-2">
              Your profile + preferences, formatted for job applications. Copy, export, and autofill a demo form.
            </div>
          </div>
          <div className="flex gap-2">
            <Link href="/dashboard" className="px-5 py-2 rounded-full border border-white/20 hover:border-white/50">
              Dashboard
            </Link>
            <Link href="/onboarding" className="px-5 py-2 rounded-full border border-white/20 hover:border-white/50">
              Preferences
            </Link>
          </div>
        </div>

        {error ? (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm whitespace-pre-wrap">
            {error}
          </div>
        ) : null}

        {loading ? (
          <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-white/70">Loading…</div>
        ) : !pref ? (
          <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-white/70">
            No profile found. Complete onboarding first.
            <div className="mt-4">
              <Link href="/onboarding" className="px-5 py-2 rounded-full border border-white/20 hover:border-white/50">
                Go to onboarding
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={copyAll}
                className="px-5 py-2 rounded-full bg-white text-black hover:bg-white/90 text-sm font-medium"
              >
                Copy All
              </button>
              <button
                onClick={exportJson}
                className="px-5 py-2 rounded-full border border-white/20 hover:border-white/50 text-sm"
              >
                Export JSON
              </button>
              <button
                onClick={autofillDemo}
                className="px-5 py-2 rounded-full border border-white/20 hover:border-white/50 text-sm"
              >
                Autofill Demo Form
              </button>
            </div>

            <Card title="Personal info (used for applications)">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  ["Full name", "fullName"],
                  ["Email", "email"],
                  ["Phone", "phone"],
                  ["LinkedIn URL", "linkedin"],
                  ["Portfolio / Website", "portfolio"],
                ].map(([label, key]) => (
                  <div key={key}>
                    <div className="text-white/60 text-sm mb-2">{label}</div>
                    <input
                      value={(personal as any)[key]}
                      onChange={(e) => setPersonal({ ...personal, [key]: e.target.value })}
                      className="w-full rounded-2xl bg-black/30 border border-white/10 p-3 text-sm outline-none focus:border-white/30"
                      placeholder={label}
                    />
                  </div>
                ))}
              </div>

              <button
                onClick={savePersonal}
                disabled={saving}
                className={`mt-4 w-full px-5 py-3 rounded-2xl font-medium transition ${
                  saving ? "bg-white/20 text-white/50" : "bg-white text-black hover:bg-white/90"
                }`}
              >
                {saving ? "Saving…" : "Save personal info"}
              </button>

              <div className="mt-3 text-white/50 text-xs">
                This stores into your existing profile JSON under <span className="text-white">profile.personal</span>.
              </div>
            </Card>

            <Card title="Copy-ready autofill fields">
              <CopyRow label="Roles" value={(pref.roles || []).join(", ")} />
              <CopyRow label="Locations" value={(pref.locations || []).join(", ")} />
              <CopyRow label="Skills" value={(pref.skills || []).join(", ")} />
              <CopyRow label="Specializations" value={(pref.specializations || []).join(", ")} />
              <CopyRow label="Values" value={(pref.values || []).join(", ")} />
              <CopyRow label="Job search status" value={pref.jobSearchStatus || ""} />
              <CopyRow label="Company sizes" value={(pref.companySizes || []).join(", ")} />
              <CopyRow label="Industries like" value={(pref.industriesLike || []).join(", ")} />
              <CopyRow label="Industries avoid" value={(pref.industriesAvoid || []).join(", ")} />
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              <Card title="Skills I want to avoid">
                <ChipList items={pref.skillsAvoid || []} />
              </Card>
              <Card title="Leadership preference / Level">
                <div className="text-sm text-white/80">
                  <div>Leadership: <span className="text-white">{pref.leadershipPreference}</span></div>
                  <div className="mt-2">Levels: <span className="text-white">{(pref.levels || []).join(", ") || "—"}</span></div>
                  <div className="mt-2">Min Salary (USD): <span className="text-white">{pref.minSalaryUsd ?? "—"}</span></div>
                </div>
              </Card>
            </div>

            <Card title="Demo application form (autofill proof)">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  ["Full Name", "fullName"],
                  ["Email", "email"],
                  ["Phone", "phone"],
                  ["LinkedIn", "linkedin"],
                  ["Portfolio", "portfolio"],
                  ["Desired Roles", "desiredRoles"],
                  ["Locations", "locations"],
                  ["Skills", "skills"],
                  ["Min Salary (USD)", "minSalary"],
                ].map(([label, key]) => (
                  <div key={key}>
                    <div className="text-white/60 text-sm mb-2">{label}</div>
                    <input
                      value={(demo as any)[key]}
                      onChange={(e) => setDemo({ ...demo, [key]: e.target.value })}
                      className="w-full rounded-2xl bg-black/30 border border-white/10 p-3 text-sm outline-none focus:border-white/30"
                      placeholder={label}
                    />
                  </div>
                ))}
              </div>

              <div className="mt-4 text-white/60 text-sm">
                Click <span className="text-white">Autofill Demo Form</span> above to populate these fields from your saved profile + preferences.
              </div>
            </Card>

            <Card title="Raw profile JSON">
              <pre className="text-xs text-white/80 whitespace-pre-wrap">{JSON.stringify(profile, null, 2)}</pre>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
