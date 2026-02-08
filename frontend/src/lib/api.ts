const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://127.0.0.1:8000";

export async function getProfile() {
  const r = await fetch(`${API_BASE}/api/profile`, { cache: "no-store" });
  if (!r.ok) throw new Error("Failed to load profile");
  return r.json();
}

export async function saveProfile(data: any) {
  const r = await fetch(`${API_BASE}/api/profile`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data }),
  });
  if (!r.ok) {
    const t = await r.text();
    throw new Error(t || "Failed to save profile");
  }
  return r.json();
}

export async function fetchJdFromUrl(url: string) {
  // try normal
  let r = await fetch(`${API_BASE}/api/jd/fetch`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });

  if (!r.ok) {
    // fallback to playwright
    r = await fetch(`${API_BASE}/api/jd/fetch_playwright`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
  }

  if (!r.ok) {
    const t = await r.text();
    throw new Error(t || "Failed to fetch JD from URL");
  }
  return r.json();
}

export async function listJobs() {
  const r = await fetch(`${API_BASE}/api/jobs`);
  return r.json();
}

export async function fitReport(payload: {
  resume_text: string;
  job_description_text: string;
  target_role?: string;
}) {
  const res = await fetch("http://127.0.0.1:8000/ai/fit_report", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    credentials: "include",
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.detail || `AI error (${res.status})`);
  }

  return res.json();
}

export async function deleteJob(jobId: number) {
  const r = await fetch(`${API_BASE}/api/jobs/${jobId}`, { method: "DELETE" });
  if (!r.ok) {
    const t = await r.text();
    throw new Error(t || "Delete job failed");
  }
  return r.json();
}

export async function analyzeResume(params: {
  resume: File;
  jd_text?: string;
  jd_url?: string;
}) {
  const fd = new FormData();
  fd.append("resume", params.resume);
  if (params.jd_text) fd.append("jd_text", params.jd_text);
  if (params.jd_url) fd.append("jd_url", params.jd_url);

  const r = await fetch(`${API_BASE}/api/analyze`, {
    method: "POST",
    body: fd,
  });

  if (!r.ok) {
    const text = await r.text();
    throw new Error(text || "Analyze failed");
  }
  return r.json();
}

export async function createJob(job: {
  company?: string | null;
  title?: string | null;
  status?: string;
  jd_text?: string | null;
  analysis_json?: string | null;
  job_url?: string | null;
}) {
  const r = await fetch(`${API_BASE}/api/jobs`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(job),
  });

  if (!r.ok) {
    const t = await r.text();
    throw new Error(t || "Create job failed");
  }

  return r.json();
}

export async function getJob(id: number) {
  const r = await fetch(`${API_BASE}/api/jobs/${id}`);
  if (!r.ok) throw new Error("Failed to load job");
  return r.json();
}

export async function patchJob(id: number, updates: any) {
  const r = await fetch(`${API_BASE}/api/jobs/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  if (!r.ok) throw new Error("Failed to update job");
  return r.json();
}

export async function generateAnswer(job_id: number, question: string) {
  const r = await fetch(`${API_BASE}/api/answers`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ job_id, question }),
  });
  if (!r.ok) {
    const t = await r.text();
    throw new Error(t || "Answer generation failed");
  }
  return r.json();
}

