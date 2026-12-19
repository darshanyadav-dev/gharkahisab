import type { Metadata } from "next";
import Link from "next/link";
import { AuthCardShell } from "@/components/auth/auth-card-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Set New Password",
};

export default function ResetPasswordPage() {
  const supabaseConfigured = isSupabaseConfigured();

  return (
    <AuthCardShell
      title="Choose a New Password"
      description="Enter your new password below. Make sure it is at least 8 characters long."
      supabaseConfigured={supabaseConfigured}
      footer={
        <p className="text-center text-sm text-muted-foreground">
          <Link
            href="/login"
            className="font-semibold text-primary hover:underline"
          >
            Return to Sign In
          </Link>
        </p>
      }
    >
      <ResetPasswordForm supabaseConfigured={supabaseConfigured} />
    </AuthCardShell>
  );
}
