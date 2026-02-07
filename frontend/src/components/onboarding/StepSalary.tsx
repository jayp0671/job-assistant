"use client";
import { UserProfile } from "./steps";

export default function StepSalary({
  profile,
  setProfile,
}: {
  profile: UserProfile;
  setProfile: (p: UserProfile) => void;
}) {
  const value = profile.minSalaryUsd ?? 120000;

  return (
    <div className="space-y-4">
      <div className="text-2xl font-semibold">${value.toLocaleString()}</div>
      <input
        type="range"
        min={40000}
        max={250000}
        step={5000}
        value={value}
        onChange={(e) => setProfile({ ...profile, minSalaryUsd: Number(e.target.value) })}
        className="w-full"
      />
      <p className="text-white/60 text-sm">
        Set your minimum base salary (we’ll use it for prioritizing + recommendations).
      </p>
    </div>
  );
}
