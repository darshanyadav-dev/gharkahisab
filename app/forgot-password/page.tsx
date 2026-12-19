import type { Metadata } from "next";
import Link from "next/link";
import { AuthCardShell } from "@/components/auth/auth-card-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Forgot Password",
};

export default function ForgotPasswordPage() {
  const supabaseConfigured = isSupabaseConfigured();

  return (
    <AuthCardShell
      title="Reset Your Password"
      description="Enter your email address and we will send you a link to set a new password."
      supabaseConfigured={supabaseConfigured}
      footer={
        <p className="text-center text-sm text-muted-foreground">
          Remembered your password?{" "}
          <Link
            href="/login"
            className="font-semibold text-primary hover:underline"
          >
            Back to Sign In
          </Link>
        </p>
      }
    >
      <ForgotPasswordForm supabaseConfigured={supabaseConfigured} />
    </AuthCardShell>
  );
}
