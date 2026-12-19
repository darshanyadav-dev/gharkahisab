"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, Loader2 } from "lucide-react";
import { completePasswordResetAction } from "@/lib/auth/actions";
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ResetPasswordFormProps {
  supabaseConfigured: boolean;
}

export function ResetPasswordForm({
  supabaseConfigured,
}: ResetPasswordFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  async function onSubmit(values: ResetPasswordInput) {
    setServerError(null);
    setSuccessMessage(null);

    const result = await completePasswordResetAction(values);
    if (!result.success) {
      setServerError(result.error ?? "Unable to update password.");
      return;
    }

    setSuccessMessage("Password updated! Taking you back to the app...");
    setTimeout(() => {
      router.push("/dashboard");
      router.refresh();
    }, 1000);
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
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-900"
        >
          {successMessage}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="reset-password" className="text-sm font-medium">
          New Password
        </Label>
        <Input
          id="reset-password"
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
        <Label htmlFor="reset-confirm" className="text-sm font-medium">
          Confirm New Password
        </Label>
        <Input
          id="reset-confirm"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter your new password"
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
            Updating Password...
          </>
        ) : (
          <>
            <KeyRound className="mr-2 size-4" aria-hidden="true" />
            Update Password
          </>
        )}
      </Button>
    </form>
  );
}
