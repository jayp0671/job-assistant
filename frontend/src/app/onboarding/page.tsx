"use client";

import { JSX, useEffect, useMemo, useState } from "react";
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
  const totalSteps = 9;

  useEffect(() => {
    (async () => {
      try {
        const res = await getProfile();
        if (res?.data) setProfile(res.data);
      } catch (e) {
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
    // Save every step (feels “agentic”, like progress is remembered)
    await saveProfile(profile);

    if (stepIndex === steps.length - 1) {
      router.push("/dashboard");
    } else {
      setStepIndex((s) => s + 1);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0b0b] text-white flex items-center justify-center">
        Loading…
      </div>
    );
  }

  return (
    <WizardShell
      title={step.title}
      subtitle={step.subtitle}
      step={stepIndex + 1}
      totalSteps={totalSteps}
      canNext={canNext}
      onBack={onBack}
      onNext={onNext}
      nextLabel={stepIndex === steps.length - 1 ? "Finish" : "Continue"}
    >
      {step.render(profile, setProfile)}
    </WizardShell>
  );
}
