"use client";
import { Pill } from "./WizardShell";
import { UserProfile, INDUSTRY_OPTIONS } from "./steps";

export default function StepIndustries({
  profile,
  setProfile,
}: {
  profile: UserProfile;
  setProfile: (p: UserProfile) => void;
}) {
  const toggleLike = (i: string) => {
    const selected = profile.industriesLike.includes(i);
    const next = selected ? profile.industriesLike.filter((x) => x !== i) : [...profile.industriesLike, i];
    setProfile({ ...profile, industriesLike: next });
  };

  const toggleAvoid = (i: string) => {
    const selected = profile.industriesAvoid.includes(i);
    const next = selected ? profile.industriesAvoid.filter((x) => x !== i) : [...profile.industriesAvoid, i];
    setProfile({ ...profile, industriesAvoid: next });
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="text-white/70 mb-3">Industries you like</div>
        <div className="flex flex-wrap gap-3">
          {INDUSTRY_OPTIONS.map((i) => (
            <Pill key={`like-${i}`} selected={profile.industriesLike.includes(i)} onClick={() => toggleLike(i)}>
              {i}
            </Pill>
          ))}
        </div>
      </div>

      <div>
        <div className="text-white/70 mb-3">Industries to avoid</div>
        <div className="flex flex-wrap gap-3">
          {INDUSTRY_OPTIONS.map((i) => (
            <Pill key={`avoid-${i}`} selected={profile.industriesAvoid.includes(i)} onClick={() => toggleAvoid(i)}>
              {i}
            </Pill>
          ))}
        </div>
      </div>
    </div>
  );
}
