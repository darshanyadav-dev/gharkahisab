"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, UserPlus } from "lucide-react";
import { signUpWithPasswordAction } from "@/lib/auth/actions";
import { signupSchema, type SignupInput } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface SignupFormProps {
  nextPath?: string;
  supabaseConfigured: boolean;
}

export function SignupForm({ nextPath, supabaseConfigured }: SignupFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: SignupInput) {
    setServerError(null);
    setSuccessMessage(null);

    const result = await signUpWithPasswordAction({
      ...values,
      next: nextPath,
    });

    if (!result.success) {
      setServerError(result.error ?? "Could not create account.");
      return;
    }

    if (result.data?.requiresEmailConfirmation) {
      setSuccessMessage(
        result.message ??
          "Account created! Please check your email and click the verification link before signing in."
      );
      return;
    }

    router.push(result.data?.redirectTo ?? "/onboarding");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
        >
          {serverError}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm leading-relaxed text-emerald-900"
        >
          {successMessage}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="signup-name" className="text-sm font-medium">
          Full Name
        </Label>
        <Input
          id="signup-name"
          type="text"
          autoComplete="name"
          placeholder="e.g. Aarav Sharma"
          disabled={!supabaseConfigured || isSubmitting}
          className="h-11 text-base"
          {...register("fullName")}
        />
        {errors.fullName && (
          <p className="text-xs text-destructive">{errors.fullName.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="signup-email" className="text-sm font-medium">
          Email Address
        </Label>
        <Input
          id="signup-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          disabled={!supabaseConfigured || isSubmitting}
          className="h-11 text-base"
          {...register("email")}
        />
        {errors.email && (
          <p className="text-xs text-destructive">{errors.email.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="signup-password" className="text-sm font-medium">
          Password
        </Label>
        <Input
          id="signup-password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          disabled={!supabaseConfigured || isSubmitting}
          className="h-11 text-base"
          {...register("password")}
        />
        {errors.password && (
          <p className="text-xs text-destructive">{errors.password.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="signup-confirm" className="text-sm font-medium">
          Confirm Password
        </Label>
        <Input
          id="signup-confirm"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          disabled={!supabaseConfigured || isSubmitting}
          className="h-11 text-base"
          {...register("confirmPassword")}
        />
        {errors.confirmPassword && (
          <p className="text-xs text-destructive">
            {errors.confirmPassword.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={!supabaseConfigured || isSubmitting}
        className="min-h-11 w-full text-base"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
            Creating Account...
          </>
        ) : (
          <>
            <UserPlus className="mr-2 size-4" aria-hidden="true" />
            Create Account
          </>
        )}
      </Button>
    </form>
  );
}
