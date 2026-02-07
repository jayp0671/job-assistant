"use client";
import { Pill } from "./WizardShell";
import { UserProfile, VALUE_OPTIONS } from "./steps";

export default function StepValues({
  profile,
  setProfile,
}: {
  profile: UserProfile;
  setProfile: (p: UserProfile) => void;
}) {
  const toggle = (v: string) => {
    const selected = profile.values.includes(v);
    const next = selected
      ? profile.values.filter((x) => x !== v)
      : [...profile.values, v].slice(0, 3); // max 3
    setProfile({ ...profile, values: next });
  };

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {VALUE_OPTIONS.map((v) => (
          <Pill
            key={v}
            selected={profile.values.includes(v)}
            onClick={() => toggle(v)}
          >
            {v}
          </Pill>
        ))}
      </div>
      <p className="mt-4 text-white/60 text-sm">
        Pick up to 3. This helps your assistant prioritize suggestions.
      </p>
    </div>
  );
}
