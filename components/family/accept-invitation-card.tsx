"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, LogIn, UserPlus } from "lucide-react";
import { acceptInvitation } from "@/lib/invitations/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface AcceptInvitationCardProps {
  token: string | null;
  tokenFormatValid: boolean;
  userEmail: string | null;
  emailVerified: boolean;
  supabaseConfigured: boolean;
}

export function AcceptInvitationCard({
  token,
  tokenFormatValid,
  userEmail,
  emailVerified,
  supabaseConfigured,
}: AcceptInvitationCardProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!supabaseConfigured) {
    return (
      <Card className="border-border bg-card shadow-sm">
        <CardHeader>
          <CardTitle>Supabase Not Configured</CardTitle>
          <CardDescription>
            Add your Supabase credentials to{" "}
            <code className="font-mono">.env.local</code> before accepting
            family invitations.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (!token || !tokenFormatValid) {
    return (
      <Card className="border-border bg-card shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl text-destructive">
            Invalid Invitation Link
          </CardTitle>
          <CardDescription>
            This invitation link is missing or incomplete. Please ask your
            household owner to share the full invitation link again.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            render={<Link href="/login" />}
            variant="outline"
            className="min-h-11 w-full"
          >
            Go to Sign In
          </Button>
        </CardContent>
      </Card>
    );
  }

  const nextUrl = `/invite/accept?token=${encodeURIComponent(token)}`;

  if (!userEmail) {
    return (
      <Card className="border-border bg-card shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl">
            You&apos;re Invited to GharKaHisab
          </CardTitle>
          <CardDescription>
            To join your family&apos;s household, please sign in or create an
            account using the exact email address that was invited.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Button
            render={<Link href={`/login?next=${encodeURIComponent(nextUrl)}`} />}
            size="lg"
            className="min-h-11 w-full text-base"
          >
            <LogIn className="mr-2 size-4" aria-hidden="true" />
            Sign In to Accept
          </Button>
          <Button
            render={
              <Link href={`/signup?next=${encodeURIComponent(nextUrl)}`} />
            }
            variant="outline"
            size="lg"
            className="min-h-11 w-full text-base"
          >
            <UserPlus className="mr-2 size-4" aria-hidden="true" />
            Create Account to Accept
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!emailVerified) {
    return (
      <Card className="border-border bg-card shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl">Verify Your Email First</CardTitle>
          <CardDescription>
            Please verify{" "}
            <span className="font-semibold text-foreground">{userEmail}</span>{" "}
            using the link sent to your inbox before accepting this invitation.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  async function handleAccept() {
    if (!token) return;
    setLoading(true);
    setErrorMsg(null);
    const res = await acceptInvitation(token);
    if (!res.success) {
      setErrorMsg(res.error ?? "Unable to accept invitation.");
      setLoading(false);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <Card className="border-border bg-card shadow-sm">
      <CardHeader>
        <CardTitle className="text-xl">Accept Family Invitation</CardTitle>
        <CardDescription>
          You are signed in as{" "}
          <span className="font-semibold text-foreground">{userEmail}</span>.
          Click below to join your family&apos;s household notebook.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {errorMsg}
          </div>
        )}

        <Button
          type="button"
          size="lg"
          disabled={loading}
          onClick={handleAccept}
          className="min-h-11 w-full text-base"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
              Joining Household...
            </>
          ) : (
            <>
              <CheckCircle2 className="mr-2 size-4" aria-hidden="true" />
              Accept & Join Household
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
