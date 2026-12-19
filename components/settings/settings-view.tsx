"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, Loader2, LogOut, Save, User } from "lucide-react";
import {
  requestPasswordResetAction,
  signOut,
  updateProfileAction,
} from "@/lib/auth/actions";
import {
  profileUpdateSchema,
  type ProfileUpdateInput,
} from "@/lib/validations/auth";
import {
  FAMILY_ROLE_LABELS,
  HOUSEHOLD_ROLE_LABELS,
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
import { StatusBadge } from "@/components/ui/status-badge";
import type { Household, HouseholdMember, Profile } from "@/types";

interface SettingsViewProps {
  profile: Profile;
  email: string;
  household: Household;
  membership: HouseholdMember;
}

export function SettingsView({
  profile,
  email,
  household,
  membership,
}: SettingsViewProps) {
  const router = useRouter();
  const [profileMsg, setProfileMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [resetMsg, setResetMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [sendingReset, setSendingReset] = useState(false);

  const form = useForm<ProfileUpdateInput>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      fullName: profile.full_name,
    },
  });

  async function onSaveProfile(values: ProfileUpdateInput) {
    setProfileMsg(null);
    const res = await updateProfileAction(values);
    if (!res.success) {
      setProfileMsg({
        type: "error",
        text: res.error ?? "Could not update profile.",
      });
      return;
    }
    setProfileMsg({ type: "success", text: "Profile saved." });
    router.refresh();
  }

  async function handlePasswordReset() {
    setSendingReset(true);
    setResetMsg(null);
    const res = await requestPasswordResetAction({ email });
    setSendingReset(false);
    if (!res.success) {
      setResetMsg({
        type: "error",
        text: res.error ?? "Could not send password reset email.",
      });
      return;
    }
    setResetMsg({
      type: "success",
      text: res.message ?? "Password reset link sent to your email.",
    });
  }

  return (
    <div className="space-y-6">
      <Card className="bg-card">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <User className="size-5 text-primary" aria-hidden="true" />
              <CardTitle className="text-lg">Household Membership</CardTitle>
            </div>
            <StatusBadge
              label={FAMILY_ROLE_LABELS[membership.family_role]}
              tone="info"
            />
          </div>
          <CardDescription>
            Member of{" "}
            <span className="font-medium text-foreground">
              {household.name}
            </span>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-muted-foreground">Email Address</span>
            <span className="font-medium text-foreground">{email}</span>
          </div>
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-muted-foreground">Family Relationship</span>
            <span className="font-medium text-foreground">
              {FAMILY_ROLE_LABELS[membership.family_role]}
            </span>
          </div>
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-muted-foreground">Household Role</span>
            <span className="font-medium text-foreground">
              {HOUSEHOLD_ROLE_LABELS[membership.household_role]}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card">
        <CardHeader>
          <CardTitle className="text-lg">Profile Details</CardTitle>
          <CardDescription>
            Update how your name appears to your family.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={form.handleSubmit(onSaveProfile)}
            className="space-y-4"
            noValidate
          >
            {profileMsg && (
              <div
                role={profileMsg.type === "error" ? "alert" : "status"}
                className={
                  profileMsg.type === "error"
                    ? "rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
                    : "rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-900"
                }
              >
                {profileMsg.text}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="settings-name" className="text-sm font-medium">
                Full Name
              </Label>
              <Input
                id="settings-name"
                type="text"
                className="h-11 text-base"
                {...form.register("fullName")}
              />
              {form.formState.errors.fullName && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.fullName.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={form.formState.isSubmitting}
              className="min-h-11"
            >
              {form.formState.isSubmitting ? (
                <>
                  <Loader2
                    className="mr-2 size-4 animate-spin"
                    aria-hidden="true"
                  />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 size-4" aria-hidden="true" />
                  Save Changes
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="bg-card">
        <CardHeader>
          <CardTitle className="text-lg">Password & Sign Out</CardTitle>
          <CardDescription>
            Send a password reset link to your email or sign out of this device.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {resetMsg && (
            <div
              role={resetMsg.type === "error" ? "alert" : "status"}
              className={
                resetMsg.type === "error"
                  ? "rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
                  : "rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-900"
              }
            >
              {resetMsg.text}
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={sendingReset}
              onClick={handlePasswordReset}
              className="min-h-11"
            >
              {sendingReset ? (
                <>
                  <Loader2
                    className="mr-2 size-4 animate-spin"
                    aria-hidden="true"
                  />
                  Sending...
                </>
              ) : (
                <>
                  <KeyRound className="mr-2 size-4" aria-hidden="true" />
                  Reset Password via Email
                </>
              )}
            </Button>

            <form action={signOut}>
              <Button
                type="submit"
                variant="destructive"
                size="lg"
                className="min-h-11 w-full sm:w-auto"
              >
                <LogOut className="mr-2 size-4" aria-hidden="true" />
                Sign Out
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
