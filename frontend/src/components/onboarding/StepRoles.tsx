"use client";
import { Pill } from "./WizardShell";
import { UserProfile, ROLE_OPTIONS, SPECIALIZATION_OPTIONS } from "./steps";

export default function StepRoles({
  profile,
  setProfile,
}: {
  profile: UserProfile;
  setProfile: (p: UserProfile) => void;
}) {
  const toggleRole = (r: string) => {
    const selected = profile.roles.includes(r);
    const next = selected ? profile.roles.filter((x) => x !== r) : [...profile.roles, r].slice(0, 5);
    setProfile({ ...profile, roles: next });
  };

  const toggleSpec = (s: string) => {
    const selected = profile.specializations.includes(s);
    const next = selected ? profile.specializations.filter((x) => x !== s) : [...profile.specializations, s].slice(0, 5);
    setProfile({ ...profile, specializations: next });
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="text-white/70 mb-3">Roles (up to 5)</div>
        <div className="flex flex-wrap gap-3">
          {ROLE_OPTIONS.map((r) => (
            <Pill key={r} selected={profile.roles.includes(r)} onClick={() => toggleRole(r)}>
              {r}
            </Pill>
          ))}
        </div>
      </div>

      <div>
        <div className="text-white/70 mb-3">Specializations (optional)</div>
        <div className="flex flex-wrap gap-3">
          {SPECIALIZATION_OPTIONS.map((s) => (
            <Pill key={s} selected={profile.specializations.includes(s)} onClick={() => toggleSpec(s)}>
              {s}
            </Pill>
          ))}
        </div>
      </div>
    </div>
  );
}
