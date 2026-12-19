import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { LoadingState } from "@/components/ui/loading-state";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { getCurrentMembership } from "@/lib/households/queries";

async function AuthenticatedAppGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login");
  }

  if (!user.email_confirmed_at) {
    redirect("/login?error=verify_email");
  }

  const membership = await getCurrentMembership();
  if (!membership) {
    redirect("/onboarding");
  }

  return <AppShell>{children}</AppShell>;
}

export default function AppGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl p-6">
          <LoadingState rows={3} />
        </div>
      }
    >
      <AuthenticatedAppGuard>{children}</AuthenticatedAppGuard>
    </Suspense>
  );
}
