"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Home,
  Link2,
  Loader2,
  ShieldCheck,
  User,
} from "lucide-react";
import { updateProfileAction } from "@/lib/auth/actions";
import { createHousehold } from "@/lib/households/actions";
import {
  profileUpdateSchema,
  type ProfileUpdateInput,
} from "@/lib/validations/auth";
import {
  createHouseholdSchema,
  type CreateHouseholdInput,
} from "@/lib/validations/household";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface OnboardingWizardProps {
  initialFullName: string;
  userEmail: string;
}

type OnboardingStep = 1 | 2 | 3;

function extractInviteToken(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  if (/^[a-f0-9]{64}$/i.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    const token = url.searchParams.get("token");
    if (token && /^[a-f0-9]{64}$/i.test(token.trim())) {
      return token.trim();
    }
  } catch {
    const match = trimmed.match(/token=([a-f0-9]{64})/i);
    if (match?.[1]) {
      return match[1];
    }
  }

  return null;
}

export function OnboardingWizard({
  initialFullName,
  userEmail,
}: OnboardingWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState<OnboardingStep>(1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [inviteInput, setInviteInput] = useState("");
  const [showJoinBox, setShowJoinBox] = useState(false);

  const profileForm = useForm<ProfileUpdateInput>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      fullName: initialFullName,
    },
  });

  const householdForm = useForm<CreateHouseholdInput>({
    resolver: zodResolver(createHouseholdSchema),
    defaultValues: {
      name: "",
    },
  });

  async function handleProfileNext(values: ProfileUpdateInput) {
    setErrorMsg(null);
    const res = await updateProfileAction(values);
    if (!res.success) {
      setErrorMsg(res.error ?? "Could not save your profile.");
      return;
    }
    setStep(2);
  }

  function handleJoinWithLink() {
    setErrorMsg(null);
    const token = extractInviteToken(inviteInput);
    if (!token) {
      setErrorMsg(
        "Please paste the complete invitation link shared by your family."
      );
      return;
    }
    router.push(`/invite/accept?token=${encodeURIComponent(token)}`);
  }

  async function handleCreateHousehold(values: CreateHouseholdInput) {
    setErrorMsg(null);
    const res = await createHousehold(values);
    if (!res.success) {
      setErrorMsg(res.error ?? "Could not create household.");
      return;
    }
    router.push("/family");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <nav aria-label="Setup steps" className="grid grid-cols-3 gap-2">
        {[
          { num: 1, label: "Your Name" },
          { num: 2, label: "Household" },
          { num: 3, label: "Create Family" },
        ].map((item) => {
          const isCurrent = step === item.num;
          const isDone = step > item.num;
          return (
            <div
              key={item.num}
              className={cn(
                "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold sm:text-sm",
                isCurrent
                  ? "border-primary bg-primary text-primary-foreground"
                  : isDone
                    ? "border-primary/30 bg-secondary text-primary"
                    : "border-border bg-card text-muted-foreground"
              )}
            >
              {isDone ? (
                <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
              ) : (
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-current text-[11px]">
                  {item.num}
                </span>
              )}
              <span className="truncate">{item.label}</span>
            </div>
          );
        })}
      </nav>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {errorMsg}
        </div>
      )}

      {step === 1 && (
        <Card className="border-border bg-card shadow-sm">
          <CardHeader>
            <div className="mb-2 flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
              <User className="size-5" aria-hidden="true" />
            </div>
            <CardTitle className="text-xl">Step 1: Confirm Your Name</CardTitle>
            <CardDescription>
              Signed in as{" "}
              <span className="font-medium text-foreground">{userEmail}</span>.
              Your family will see this name next to your household records.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={profileForm.handleSubmit(handleProfileNext)}
              className="space-y-4"
              noValidate
            >
              <div className="space-y-2">
                <Label htmlFor="onb-name" className="text-sm font-medium">
                  Full Name
                </Label>
                <Input
                  id="onb-name"
                  type="text"
                  placeholder="Your full name"
                  className="h-11 text-base"
                  {...profileForm.register("fullName")}
                />
                {profileForm.formState.errors.fullName && (
                  <p className="text-xs text-destructive">
                    {profileForm.formState.errors.fullName.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={profileForm.formState.isSubmitting}
                className="min-h-11 w-full text-base"
              >
                {profileForm.formState.isSubmitting ? (
                  <>
                    <Loader2
                      className="mr-2 size-4 animate-spin"
                      aria-hidden="true"
                    />
                    Saving...
                  </>
                ) : (
                  <>
                    Continue
                    <ArrowRight className="ml-2 size-4" aria-hidden="true" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card className="border-border bg-card shadow-sm">
          <CardHeader>
            <div className="mb-2 flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
              <Home className="size-5" aria-hidden="true" />
            </div>
            <CardTitle className="text-xl">
              Step 2: Create or Join a Household
            </CardTitle>
            <CardDescription>
              If you are setting up GharKaHisab for your family, create a new
              household. If you received an invitation link, open it below.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setShowJoinBox(false);
                setStep(3);
              }}
              className="flex w-full items-start gap-4 rounded-xl border border-border bg-background p-4 text-left transition-colors hover:border-primary/50 hover:bg-secondary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Home className="size-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-foreground">
                  Create a New Household (Son / Owner)
                </div>
                <p className="text-sm text-muted-foreground">
                  Start your family notebook and invite Father and Mother.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setShowJoinBox((prev) => !prev);
              }}
              className="flex w-full items-start gap-4 rounded-xl border border-border bg-background p-4 text-left transition-colors hover:border-primary/50 hover:bg-secondary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                <Link2 className="size-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-foreground">
                  Join with a Family Invitation Link
                </div>
                <p className="text-sm text-muted-foreground">
                  For Father or Mother who received an invitation link.
                </p>
              </div>
            </button>

            {showJoinBox && (
              <div className="space-y-3 rounded-xl border border-border bg-secondary/30 p-4">
                <Label
                  htmlFor="invite-link-input"
                  className="text-sm font-medium"
                >
                  Paste Invitation Link
                </Label>
                <Input
                  id="invite-link-input"
                  type="text"
                  value={inviteInput}
                  onChange={(e) => setInviteInput(e.target.value)}
                  placeholder="https://.../invite/accept?token=..."
                  className="h-11 bg-card text-base"
                />
                <Button
                  type="button"
                  size="lg"
                  onClick={handleJoinWithLink}
                  className="min-h-11 w-full text-base"
                >
                  Open Invitation
                  <ArrowRight className="ml-2 size-4" aria-hidden="true" />
                </Button>
              </div>
            )}

            <Button
              type="button"
              variant="ghost"
              size="lg"
              onClick={() => setStep(1)}
              className="min-h-11 w-full text-muted-foreground"
            >
              <ArrowLeft className="mr-2 size-4" aria-hidden="true" />
              Back
            </Button>
          </CardContent>
        </Card>
      )}

      {step === 3 && (
        <Card className="border-border bg-card shadow-sm">
          <CardHeader>
            <div className="mb-2 flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
              <Home className="size-5" aria-hidden="true" />
            </div>
            <CardTitle className="text-xl">
              Step 3: Name Your Household
            </CardTitle>
            <CardDescription>
              You will be registered as the household owner (Son) and can invite
              Father and Mother right away.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={householdForm.handleSubmit(handleCreateHousehold)}
              className="space-y-5"
              noValidate
            >
              <div className="space-y-2">
                <Label htmlFor="household-name" className="text-sm font-medium">
                  Household Name
                </Label>
                <Input
                  id="household-name"
                  type="text"
                  placeholder="e.g. Sharma Family"
                  className="h-11 text-base"
                  {...householdForm.register("name")}
                />
                {householdForm.formState.errors.name && (
                  <p className="text-xs text-destructive">
                    {householdForm.formState.errors.name.message}
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-primary/20 bg-secondary/40 p-3.5 text-sm text-foreground">
                <div className="flex items-center gap-2 font-semibold text-primary">
                  <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
                  Your Role: Son (Household Owner)
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Next, you will be able to invite Father and Mother using their
                  email addresses.
                </p>
              </div>

              <div className="flex flex-col gap-2.5 pt-1">
                <Button
                  type="submit"
                  size="lg"
                  disabled={householdForm.formState.isSubmitting}
                  className="min-h-11 w-full text-base"
                >
                  {householdForm.formState.isSubmitting ? (
                    <>
                      <Loader2
                        className="mr-2 size-4 animate-spin"
                        aria-hidden="true"
                      />
                      Creating Household...
                    </>
                  ) : (
                    "Create Household & Invite Parents"
                  )}
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="lg"
                  onClick={() => setStep(2)}
                  disabled={householdForm.formState.isSubmitting}
                  className="min-h-11 w-full text-muted-foreground"
                >
                  <ArrowLeft className="mr-2 size-4" aria-hidden="true" />
                  Back
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
