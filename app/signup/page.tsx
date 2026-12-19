import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AuthCardShell } from "@/components/auth/auth-card-shell";
import { SignupForm } from "@/components/auth/signup-form";
import { Skeleton } from "@/components/ui/skeleton";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getSafeRedirectPath } from "@/lib/utils/redirect";

export const metadata: Metadata = {
  title: "Create Account",
};

interface SignupPageProps {
  searchParams: Promise<{ next?: string }>;
}

async function SignupContent({ searchParams }: SignupPageProps) {
  const params = await searchParams;
  const supabaseConfigured = isSupabaseConfigured();
  const nextPath = params.next
    ? getSafeRedirectPath(params.next, "/onboarding")
    : undefined;

  const loginHref = nextPath
    ? `/login?next=${encodeURIComponent(nextPath)}`
    : "/login";

  return (
    <AuthCardShell
      title="Create Your Account"
      description="Each family member (Son, Father, and Mother) uses their own private account."
      supabaseConfigured={supabaseConfigured}
      footer={
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href={loginHref}
            className="font-semibold text-primary hover:underline"
          >
            Sign In
          </Link>
        </p>
      }
    >
      <SignupForm
        nextPath={nextPath}
        supabaseConfigured={supabaseConfigured}
      />
    </AuthCardShell>
  );
}

export default function SignupPage({ searchParams }: SignupPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background p-4">
          <Skeleton className="h-[460px] w-full max-w-md rounded-2xl" />
        </div>
      }
    >
      <SignupContent searchParams={searchParams} />
    </Suspense>
  );
}
