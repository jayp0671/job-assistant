"use client";
import { Pill } from "./WizardShell";
import { UserProfile, SKILL_OPTIONS } from "./steps";

export default function StepSkills({
  profile,
  setProfile,
}: {
  profile: UserProfile;
  setProfile: (p: UserProfile) => void;
}) {
  const toggleHave = (s: string) => {
    const selected = profile.skills.includes(s);
    const next = selected ? profile.skills.filter((x) => x !== s) : [...profile.skills, s];
    setProfile({ ...profile, skills: next });
  };

  const toggleAvoid = (s: string) => {
    const selected = profile.skillsAvoid.includes(s);
    const next = selected ? profile.skillsAvoid.filter((x) => x !== s) : [...profile.skillsAvoid, s];
    setProfile({ ...profile, skillsAvoid: next });
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="text-white/70 mb-3">Skills you have / enjoy</div>
        <div className="flex flex-wrap gap-3">
          {SKILL_OPTIONS.map((s) => (
            <Pill key={`have-${s}`} selected={profile.skills.includes(s)} onClick={() => toggleHave(s)}>
              {s}
            </Pill>
          ))}
        </div>
      </div>

      <div>
        <div className="text-white/70 mb-3">Skills you don’t want to use</div>
        <div className="flex flex-wrap gap-3">
          {SKILL_OPTIONS.map((s) => (
            <Pill key={`no-${s}`} selected={profile.skillsAvoid.includes(s)} onClick={() => toggleAvoid(s)}>
              {s}
            </Pill>
          ))}
        </div>
      </div>
    </div>
  );
}
