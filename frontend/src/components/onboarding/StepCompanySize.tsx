"use client";
import { Pill } from "./WizardShell";
import { UserProfile, COMPANY_SIZE_OPTIONS } from "./steps";

export default function StepCompanySize({
  profile,
  setProfile,
}: {
  profile: UserProfile;
  setProfile: (p: UserProfile) => void;
}) {
  const toggle = (s: string) => {
    const selected = profile.companySizes.includes(s);
    const next = selected
      ? profile.companySizes.filter((x) => x !== s)
      : [...profile.companySizes, s];
    setProfile({ ...profile, companySizes: next });
  };

  return (
    <div className="flex flex-wrap gap-3">
      {COMPANY_SIZE_OPTIONS.map((s) => (
        <Pill key={s} selected={profile.companySizes.includes(s)} onClick={() => toggle(s)}>
          {s}
        </Pill>
      ))}
    </div>
  );
}
