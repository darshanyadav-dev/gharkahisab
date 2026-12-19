"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { getSafeRedirectPath } from "@/lib/utils/redirect";
import {
  forgotPasswordSchema,
  loginSchema,
  profileUpdateSchema,
  resetPasswordSchema,
  signupSchema,
} from "@/lib/validations/auth";

export interface ActionResult<T = void> {
  success: boolean;
  error?: string;
  message?: string;
  data?: T;
}

async function getOriginUrl(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) {
    return configured.replace(/\/$/, "");
  }
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || "http";
  return `${proto}://${host}`;
}

export async function signInWithPasswordAction(input: {
  email: string;
  password: string;
  next?: string;
}): Promise<ActionResult<{ redirectTo: string }>> {
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error:
        "Supabase is not configured yet. Please add your project credentials to .env.local.",
    };
  }

  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid login details.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    if (error.message.toLowerCase().includes("email not confirmed")) {
      return {
        success: false,
        error:
          "Please verify your email address first using the link sent to your inbox.",
      };
    }
    if (error.message === "Invalid login credentials") {
      return {
        success: false,
        error: "Incorrect email or password. Please try again.",
      };
    }
    return {
      success: false,
      error: "Unable to sign in right now. Please try again.",
    };
  }

  if (data.user && !data.user.email_confirmed_at) {
    await supabase.auth.signOut();
    return {
      success: false,
      error:
        "Your email address is not verified yet. Please check your inbox and verify before signing in.",
    };
  }

  const redirectTo = getSafeRedirectPath(input.next, "/dashboard");
  revalidatePath("/", "layout");
  return {
    success: true,
    data: { redirectTo },
  };
}

export async function signUpWithPasswordAction(input: {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  next?: string;
}): Promise<
  ActionResult<{ requiresEmailConfirmation: boolean; redirectTo: string }>
> {
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error:
        "Supabase is not configured yet. Please add your project credentials to .env.local.",
    };
  }

  const parsed = signupSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid registration details.",
    };
  }

  const origin = await getOriginUrl();
  const safeNext = getSafeRedirectPath(input.next, "/onboarding");
  const emailRedirectTo = `${origin}/auth/callback?next=${encodeURIComponent(safeNext)}`;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo,
      data: {
        full_name: parsed.data.fullName,
      },
    },
  });

  if (error) {
    return {
      success: false,
      error: "Unable to create account right now. Please check your details.",
    };
  }

  if (
    data.user &&
    Array.isArray(data.user.identities) &&
    data.user.identities.length === 0
  ) {
    return {
      success: false,
      error: "An account with this email already exists. Please sign in instead.",
    };
  }

  const requiresEmailConfirmation = !data.session;
  revalidatePath("/", "layout");

  return {
    success: true,
    message: requiresEmailConfirmation
      ? "Account created! Please check your email and click the verification link before signing in."
      : "Account created! Taking you to household setup.",
    data: {
      requiresEmailConfirmation,
      redirectTo: safeNext,
    },
  };
}

export async function requestPasswordResetAction(input: {
  email: string;
}): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error:
        "Supabase is not configured yet. Please add your project credentials to .env.local.",
    };
  }

  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Please enter a valid email.",
    };
  }

  const origin = await getOriginUrl();
  const redirectTo = `${origin}/auth/callback?next=/reset-password`;

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    {
      redirectTo,
    }
  );

  if (error) {
    return {
      success: false,
      error: "Could not send password reset email. Please try again later.",
    };
  }

  return {
    success: true,
    message:
      "If an account exists for that email, a password reset link has been sent.",
  };
}

export async function completePasswordResetAction(input: {
  password: string;
  confirmPassword: string;
}): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error:
        "Supabase is not configured yet. Please add your project credentials to .env.local.",
    };
  }

  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid password.",
    };
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return {
      success: false,
      error:
        "Your reset link has expired or is invalid. Please request a new password reset link.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return {
      success: false,
      error: "Unable to update password. Please try again.",
    };
  }

  revalidatePath("/", "layout");
  return {
    success: true,
    message: "Your password has been updated.",
  };
}

export async function updateProfileAction(input: {
  fullName: string;
}): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error: "Supabase is not configured yet.",
    };
  }

  const user = await getAuthenticatedUser();
  if (!user) {
    return {
      success: false,
      error: "You must be signed in to update your profile.",
    };
  }

  const parsed = profileUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid profile details.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
    })
    .eq("id", user.id);

  if (error) {
    return {
      success: false,
      error: "Could not save profile changes.",
    };
  }

  revalidatePath("/onboarding");
  revalidatePath("/settings");
  revalidatePath("/family");
  revalidatePath("/dashboard");
  return {
    success: true,
    message: "Profile updated.",
  };
}

export async function signOut(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  revalidatePath("/", "layout");
  redirect("/login");
}
