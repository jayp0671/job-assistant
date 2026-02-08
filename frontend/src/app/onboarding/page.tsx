"use client";

import { JSX, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import WizardShell from "@/components/onboarding/WizardShell";
import StepValues from "@/components/onboarding/StepValues";
import StepRoles from "@/components/onboarding/StepRoles";
import StepLocations from "@/components/onboarding/StepLocations";
import StepLevel from "@/components/onboarding/StepLevel";
import StepCompanySize from "@/components/onboarding/StepCompanySize";
import StepIndustries from "@/components/onboarding/StepIndustries";
import StepSkills from "@/components/onboarding/StepSkills";
import StepSalary from "@/components/onboarding/StepSalary";
import StepStatus from "@/components/onboarding/StepStatus";

import { DEFAULT_PROFILE, UserProfile } from "@/components/onboarding/steps";
import { getProfile, saveProfile } from "@/lib/api";
import { Card, Button, Badge } from "@/components/ui";

type Step = {
  title: string;
  subtitle: string;
  isValid: (p: UserProfile) => boolean;
  render: (p: UserProfile, setP: (p: UserProfile) => void) => JSX.Element;
};

export default function OnboardingPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [stepIndex, setStepIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const totalSteps = 9;

  useEffect(() => {
    (async () => {
      try {
        const res = await getProfile();
        if (res?.data) setProfile(res.data);
      } catch {
        // ignore; first time user
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const steps: Step[] = useMemo(
    () => [
      {
        title: "What do you value in a new role?",
        subtitle: "Pick up to 3. We’ll use this to tune suggestions.",
        isValid: (p) => p.values.length > 0,
        render: (p, setP) => <StepValues profile={p} setProfile={setP} />,
      },
      {
        title: "What kinds of roles are you interested in?",
        subtitle: "Choose roles + optional specializations.",
        isValid: (p) => p.roles.length > 0,
        render: (p, setP) => <StepRoles profile={p} setProfile={setP} />,
      },
      {
        title: "Where would you like to work?",
        subtitle: "Select all locations you’re open to.",
        isValid: (p) => p.locations.length > 0,
        render: (p, setP) => <StepLocations profile={p} setProfile={setP} />,
      },
      {
        title: "What level are you targeting?",
        subtitle: "Pick up to 2 levels and a leadership preference.",
        isValid: (p) => p.levels.length > 0,
        render: (p, setP) => <StepLevel profile={p} setProfile={setP} />,
      },
      {
        title: "Ideal company size?",
        subtitle: "Select all that apply.",
        isValid: (p) => p.companySizes.length > 0,
        render: (p, setP) => <StepCompanySize profile={p} setProfile={setP} />,
      },
      {
        title: "Industries",
        subtitle: "Pick what excites you — and what you want to avoid.",
        isValid: (_p) => true,
        render: (p, setP) => <StepIndustries profile={p} setProfile={setP} />,
      },
      {
        title: "Skills",
        subtitle: "Pick your strengths + what you’d rather not do.",
        isValid: (p) => p.skills.length > 0,
        render: (p, setP) => <StepSkills profile={p} setProfile={setP} />,
      },
      {
        title: "Minimum base salary",
        subtitle: "We’ll use this for prioritizing jobs and recommendations.",
        isValid: (_p) => true,
        render: (p, setP) => <StepSalary profile={p} setProfile={setP} />,
      },
      {
        title: "Job search status",
        subtitle: "This helps tailor outreach and pacing.",
        isValid: (p) => !!p.jobSearchStatus,
        render: (p, setP) => <StepStatus profile={p} setProfile={setP} />,
      },
    ],
    []
  );

  const step = steps[stepIndex];
  const canNext = step.isValid(profile);

  const onBack = () => {
    if (stepIndex === 0) return;
    setStepIndex((s) => s - 1);
  };

  const onNext = async () => {
    setSaving(true);
    try {
      // Save every step (agentic progress)
      await saveProfile(profile);

      if (stepIndex === steps.length - 1) {
        router.push("/dashboard");
      } else {
        setStepIndex((s) => s + 1);
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Card className="p-8">
          <div className="text-white/80 font-medium">Loading preferences…</div>
          <div className="text-white/60 text-sm mt-1">
            Pulling your saved profile.
          </div>
        </Card>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      {/* Premium header wrapper for wizard */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-white/60 text-sm">AI-Powered Job Assistant</p>
          <h1 className="text-3xl font-semibold tracking-tight">
            Preferences Wizard
          </h1>
          <p className="text-white/60 mt-2">
            Set your goals once. We’ll tailor everything around it.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/dashboard">
            <Button variant="ghost">← Back to Dashboard</Button>
          </Link>

          <Badge className="bg-white/5 text-white/70">
            Step {stepIndex + 1} / {totalSteps}
          </Badge>

          <Button
            variant="secondary"
            disabled={saving}
            onClick={async () => {
              setSaving(true);
              try {
                await saveProfile(profile);
              } finally {
                setSaving(false);
              }
            }}
          >
            {saving ? "Saving…" : "Save"}
          </Button>
        </div>
      </div>

      {/* Wizard container in a glass card */}
      <Card className="mt-6 p-2 md:p-3">
        <WizardShell
          title={step.title}
          subtitle={step.subtitle}
          step={stepIndex + 1}
          totalSteps={totalSteps}
          canNext={canNext && !saving}
          onBack={onBack}
          onNext={onNext}
          nextLabel={stepIndex === steps.length - 1 ? "Finish" : "Continue"}
        >
          {step.render(profile, setProfile)}
        </WizardShell>
      </Card>

      {/* Subtle footer helper */}
      <div className="mt-4 text-white/45 text-sm">
        Tip: Your progress is saved each step, so you can bounce anytime.
      </div>
    </main>
  );
}
