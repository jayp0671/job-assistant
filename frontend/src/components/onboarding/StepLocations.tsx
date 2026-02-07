"use client";
import { Pill } from "./WizardShell";
import { UserProfile, LOCATION_OPTIONS } from "./steps";

export default function StepLocations({
  profile,
  setProfile,
}: {
  profile: UserProfile;
  setProfile: (p: UserProfile) => void;
}) {
  const toggle = (loc: string) => {
    const selected = profile.locations.includes(loc);
    const next = selected
      ? profile.locations.filter((x) => x !== loc)
      : [...profile.locations, loc];
    setProfile({ ...profile, locations: next });
  };

  return (
    <div className="flex flex-wrap gap-3">
      {LOCATION_OPTIONS.map((l) => (
        <Pill key={l} selected={profile.locations.includes(l)} onClick={() => toggle(l)}>
          {l}
        </Pill>
      ))}
    </div>
  );
}
