"use client";
import { Pill } from "./WizardShell";
import { UserProfile, LEVEL_OPTIONS, LeadershipPreference } from "./steps";

export default function StepLevel({
  profile,
  setProfile,
}: {
  profile: UserProfile;
  setProfile: (p: UserProfile) => void;
}) {
  const toggleLevel = (lvl: string) => {
    const selected = profile.levels.includes(lvl);
    const next = selected
      ? profile.levels.filter((x) => x !== lvl)
      : [...profile.levels, lvl].slice(0, 2);
    setProfile({ ...profile, levels: next });
  };

  const setLeadership = (v: LeadershipPreference) => {
    setProfile({ ...profile, leadershipPreference: v });
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="text-white/70 mb-3">Level (up to 2)</div>
        <div className="flex flex-wrap gap-3">
          {LEVEL_OPTIONS.map((l) => (
            <Pill key={l} selected={profile.levels.includes(l)} onClick={() => toggleLevel(l)}>
              {l}
            </Pill>
          ))}
        </div>
      </div>

      <div>
        <div className="text-white/70 mb-3">Leadership preference</div>
        <div className="flex flex-wrap gap-3">
          <Pill selected={profile.leadershipPreference === "IC"} onClick={() => setLeadership("IC")}>
            Individual Contributor
          </Pill>
          <Pill selected={profile.leadershipPreference === "MANAGER"} onClick={() => setLeadership("MANAGER")}>
            Manager
          </Pill>
          <Pill
            selected={profile.leadershipPreference === "NO_PREFERENCE"}
            onClick={() => setLeadership("NO_PREFERENCE")}
          >
            No preference
          </Pill>
        </div>
      </div>
    </div>
  );
}
