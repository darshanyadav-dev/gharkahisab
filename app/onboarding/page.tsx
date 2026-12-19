import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signOut } from "@/lib/auth/actions";
import { getAuthenticatedUser, getCurrentProfile } from "@/lib/auth/session";
import { getCurrentMembership } from "@/lib/households/queries";
import { BrandLogo } from "@/components/layout/brand-logo";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";

export const metadata: Metadata = {
  title: "Household Setup",
};

async function OnboardingContent() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login?next=/onboarding");
  }

  if (!user.email_confirmed_at) {
    redirect("/login?error=verify_email");
  }

  const membership = await getCurrentMembership();
  if (membership) {
    redirect("/dashboard");
  }

  const profile = await getCurrentProfile();

  return (
    <OnboardingWizard
      initialFullName={profile?.full_name ?? ""}
      userEmail={user.email ?? ""}
    />
  );
}

export default function OnboardingPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-2xl items-center justify-between px-4">
          <BrandLogo href="/onboarding" />
          <form action={signOut}>
            <Button type="submit" variant="ghost" size="sm">
              Sign Out
            </Button>
          </form>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8 sm:py-10">
        <div className="mb-6 space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Set Up Your Household
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Complete these steps to create your family notebook or accept an
            invitation.
          </p>
        </div>

        <Suspense fallback={<LoadingState rows={2} />}>
          <OnboardingContent />
        </Suspense>
      </main>
    </div>
  );
}
