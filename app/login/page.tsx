import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AuthCardShell } from "@/components/auth/auth-card-shell";
import { LoginForm } from "@/components/auth/login-form";
import { Skeleton } from "@/components/ui/skeleton";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getSafeRedirectPath } from "@/lib/utils/redirect";

export const metadata: Metadata = {
  title: "Sign In",
};

interface LoginPageProps {
  searchParams: Promise<{ next?: string; setup?: string; error?: string }>;
}

async function LoginContent({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const supabaseConfigured = isSupabaseConfigured();
  const nextPath = params.next
    ? getSafeRedirectPath(params.next, "/dashboard")
    : undefined;

  const signupHref = nextPath
    ? `/signup?next=${encodeURIComponent(nextPath)}`
    : "/signup";

  return (
    <AuthCardShell
      title="Welcome Back"
      description="Sign in with your own family account to open GharKaHisab."
      supabaseConfigured={supabaseConfigured}
      setupNotice={params.setup === "missing"}
      footer={
        <p className="text-center text-sm text-muted-foreground">
          New to GharKaHisab?{" "}
          <Link
            href={signupHref}
            className="font-semibold text-primary hover:underline"
          >
            Create Account
          </Link>
        </p>
      }
    >
      {params.error === "auth_callback_failed" && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
        >
          We could not verify that link. Please try signing in or request a new
          link.
        </div>
      )}
      {params.error === "verify_email" && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900"
        >
          Please verify your email address using the link sent to your inbox
          before continuing.
        </div>
      )}
      <LoginForm
        nextPath={nextPath}
        supabaseConfigured={supabaseConfigured}
      />
    </AuthCardShell>
  );
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background p-4">
          <Skeleton className="h-96 w-full max-w-md rounded-2xl" />
        </div>
      }
    >
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
