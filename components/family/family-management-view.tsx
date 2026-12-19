"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Check,
  Copy,
  Link2,
  Loader2,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { createInvitation, revokeInvitation } from "@/lib/invitations/actions";
import { getEffectiveInvitationStatus } from "@/lib/invitations/tokens";
import {
  createInvitationSchema,
  FAMILY_ROLES,
  FAMILY_ROLE_LABELS,
  HOUSEHOLD_ROLE_LABELS,
  INVITABLE_PARENT_ROLES,
  type CreateInvitationInput,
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
import { cn } from "@/lib/utils";
import type {
  FamilyRole,
  Household,
  HouseholdInvitation,
  HouseholdMember,
  HouseholdMemberWithProfile,
  InvitationStatus,
} from "@/types";

interface FamilyManagementViewProps {
  household: Household;
  currentMembership: HouseholdMember;
  members: HouseholdMemberWithProfile[];
  invitations: HouseholdInvitation[];
}

const INVITE_STATUS_TONES: Record<
  InvitationStatus,
  "info" | "success" | "danger" | "warning"
> = {
  pending: "info",
  accepted: "success",
  revoked: "danger",
  expired: "warning",
};

function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function FamilyManagementView({
  household,
  currentMembership,
  members,
  invitations,
}: FamilyManagementViewProps) {
  const router = useRouter();
  const isOwnerOrAdmin =
    currentMembership.household_role === "owner" ||
    currentMembership.household_role === "admin";

  const [serverError, setServerError] = useState<string | null>(null);
  const [inviteResult, setInviteResult] = useState<{
    url: string;
    note: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const memberByRole = new Map<FamilyRole, HouseholdMemberWithProfile>();
  for (const m of members) {
    memberByRole.set(m.family_role, m);
  }

  const remainingParentRoles = INVITABLE_PARENT_ROLES.filter(
    (role) => !memberByRole.has(role)
  );

  const form = useForm<CreateInvitationInput>({
    resolver: zodResolver(createInvitationSchema),
    defaultValues: {
      email: "",
      familyRole: remainingParentRoles[0] ?? "father",
    },
  });

  const selectedRole = form.watch("familyRole");

  async function onCreateInvite(values: CreateInvitationInput) {
    setServerError(null);
    setInviteResult(null);
    setCopied(false);

    const res = await createInvitation(values);
    if (!res.success || !res.data) {
      setServerError(res.error ?? "Could not create invitation.");
      return;
    }

    setInviteResult({
      url: res.data.inviteUrl,
      note: res.data.deliveryNote,
    });
    form.reset({
      email: "",
      familyRole: remainingParentRoles[0] ?? "father",
    });
    router.refresh();
  }

  async function handleCopyLink() {
    if (!inviteResult?.url) return;
    await navigator.clipboard.writeText(inviteResult.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  async function handleRevoke(invitationId: string) {
    setRevokingId(invitationId);
    setServerError(null);
    const res = await revokeInvitation(invitationId);
    setRevokingId(null);
    if (!res.success) {
      setServerError(res.error ?? "Could not revoke invitation.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {/* Household Summary */}
      <Card className="border-primary/20 bg-secondary/40 shadow-xs">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="size-5 text-primary" aria-hidden="true" />
              <CardTitle className="text-xl">{household.name}</CardTitle>
            </div>
            <StatusBadge
              label={HOUSEHOLD_ROLE_LABELS[currentMembership.household_role]}
              tone="info"
            />
          </div>
          <CardDescription>
            {members.length} of 3 family members have joined this household.
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Family Members Grid */}
      <section aria-labelledby="members-heading" className="space-y-3">
        <h2
          id="members-heading"
          className="text-base font-semibold text-foreground sm:text-lg"
        >
          Family Members
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          {FAMILY_ROLES.map((role) => {
            const member = memberByRole.get(role);
            const isCurrentUser =
              member?.user_id === currentMembership.user_id;

            return (
              <Card key={role} className="bg-card">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-primary">
                      {FAMILY_ROLE_LABELS[role]}
                    </span>
                    {member ? (
                      <StatusBadge label="Joined" tone="success" />
                    ) : (
                      <StatusBadge label="Not Joined" tone="warning" />
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-1.5">
                  {member ? (
                    <>
                      <p className="text-base font-semibold text-foreground">
                        {member.profile?.full_name ?? "Family Member"}
                        {isCurrentUser && (
                          <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                            (You)
                          </span>
                        )}
                      </p>
                      {member.profile?.email && (
                        <p className="truncate text-xs text-muted-foreground">
                          {member.profile.email}
                        </p>
                      )}
                      {member.household_role !== "member" && (
                        <div className="inline-flex items-center gap-1 pt-1 text-xs font-medium text-primary">
                          <ShieldCheck className="size-3.5" aria-hidden="true" />
                          {HOUSEHOLD_ROLE_LABELS[member.household_role]}
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Waiting for {FAMILY_ROLE_LABELS[role]} to accept an
                      invitation.
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Owner/Admin Invitation Controls (hidden from ordinary members) */}
      {isOwnerOrAdmin && (
        <section aria-labelledby="invite-heading" className="space-y-4">
          <Card className="bg-card">
            <CardHeader>
              <div className="flex items-center gap-2">
                <UserPlus className="size-5 text-primary" aria-hidden="true" />
                <CardTitle id="invite-heading" className="text-lg">
                  Invite Father or Mother
                </CardTitle>
              </div>
              <CardDescription>
                Create a private, single-use invitation (valid for 7 days) tied
                to their email address.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              {serverError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
                >
                  {serverError}
                </div>
              )}

              {inviteResult && (
                <div className="space-y-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
                    <Link2 className="size-4 shrink-0" aria-hidden="true" />
                    Invitation Created
                  </div>
                  <p className="text-xs leading-relaxed text-emerald-900">
                    {inviteResult.note}
                  </p>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Input
                      readOnly
                      value={inviteResult.url}
                      aria-label="Invitation link"
                      className="h-10 bg-white font-mono text-xs"
                    />
                    <Button
                      type="button"
                      onClick={handleCopyLink}
                      className="min-h-10 shrink-0"
                    >
                      {copied ? (
                        <>
                          <Check className="mr-1.5 size-4" aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="mr-1.5 size-4" aria-hidden="true" />
                          Copy Link
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}

              {remainingParentRoles.length === 0 ? (
                <p className="rounded-xl border border-border bg-secondary/40 px-4 py-3 text-sm text-muted-foreground">
                  Both Father and Mother have already joined this household.
                </p>
              ) : (
                <form
                  onSubmit={form.handleSubmit(onCreateInvite)}
                  className="space-y-4"
                  noValidate
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label
                        htmlFor="invite-email"
                        className="text-sm font-medium"
                      >
                        Parent&apos;s Email Address
                      </Label>
                      <Input
                        id="invite-email"
                        type="email"
                        placeholder="parent@example.com"
                        className="h-11 text-base"
                        {...form.register("email")}
                      />
                      {form.formState.errors.email && (
                        <p className="text-xs text-destructive">
                          {form.formState.errors.email.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">
                        Family Relationship
                      </Label>
                      <div className="grid grid-cols-2 gap-2">
                        {INVITABLE_PARENT_ROLES.map((role) => {
                          const active = selectedRole === role;
                          const alreadyJoined = memberByRole.has(role);
                          return (
                            <button
                              key={role}
                              type="button"
                              disabled={alreadyJoined}
                              onClick={() =>
                                form.setValue("familyRole", role, {
                                  shouldValidate: true,
                                })
                              }
                              className={cn(
                                "flex min-h-11 items-center justify-center rounded-xl border px-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                                active
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : "border-border bg-background text-foreground hover:bg-secondary/50"
                              )}
                            >
                              {FAMILY_ROLE_LABELS[role]}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    disabled={form.formState.isSubmitting}
                    className="min-h-11 w-full sm:w-auto"
                  >
                    {form.formState.isSubmitting ? (
                      <>
                        <Loader2
                          className="mr-2 size-4 animate-spin"
                          aria-hidden="true"
                        />
                        Sending Invitation...
                      </>
                    ) : (
                      "Send Invitation"
                    )}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardHeader>
              <CardTitle className="text-lg">Invitations</CardTitle>
              <CardDescription>
                Track pending, accepted, expired, and revoked invitations.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {invitations.length === 0 ? (
                <p className="py-4 text-sm text-muted-foreground">
                  No invitations have been created yet.
                </p>
              ) : (
                <div className="divide-y divide-border">
                  {invitations.map((inv) => {
                    const status = getEffectiveInvitationStatus(inv);
                    return (
                      <div
                        key={inv.id}
                        className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium text-foreground">
                              {inv.invited_email}
                            </span>
                            <StatusBadge
                              label={FAMILY_ROLE_LABELS[inv.family_role]}
                              tone="neutral"
                            />
                            <StatusBadge
                              label={
                                status.charAt(0).toUpperCase() + status.slice(1)
                              }
                              tone={INVITE_STATUS_TONES[status]}
                            />
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Expires on {formatShortDate(inv.expires_at)}
                          </p>
                        </div>

                        {status === "pending" && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={revokingId === inv.id}
                            onClick={() => handleRevoke(inv.id)}
                            className="min-h-9 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          >
                            {revokingId === inv.id ? (
                              <Loader2
                                className="mr-1.5 size-3.5 animate-spin"
                                aria-hidden="true"
                              />
                            ) : (
                              <Trash2
                                className="mr-1.5 size-3.5"
                                aria-hidden="true"
                              />
                            )}
                            Revoke
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      )}
    </div>
  );
}
