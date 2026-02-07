"use client";
import { Pill } from "./WizardShell";
import { STATUS_OPTIONS, UserProfile } from "./steps";

export default function StepStatus({
  profile,
  setProfile,
}: {
  profile: UserProfile;
  setProfile: (p: UserProfile) => void;
}) {
  return (
    <div className="flex flex-wrap gap-3">
      {STATUS_OPTIONS.map((s) => (
        <Pill
          key={s.key}
          selected={profile.jobSearchStatus === s.key}
          onClick={() => setProfile({ ...profile, jobSearchStatus: s.key })}
        >
          {s.label}
        </Pill>
      ))}
    </div>
  );
}
