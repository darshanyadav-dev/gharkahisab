import { Suspense } from "react";
import type { Metadata } from "next";
import { AcceptInvitationCard } from "@/components/family/accept-invitation-card";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Skeleton } from "@/components/ui/skeleton";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { invitationTokenSchema } from "@/lib/validations/household";

export const metadata: Metadata = {
  title: "Accept Family Invitation",
};

interface AcceptInvitePageProps {
  searchParams: Promise<{ token?: string }>;
}

async function AcceptInviteContent({ searchParams }: AcceptInvitePageProps) {
  const params = await searchParams;
  const rawToken = params.token?.trim() ?? null;
  const tokenFormatValid = rawToken
    ? invitationTokenSchema.safeParse(rawToken).success
    : false;

  const supabaseConfigured = isSupabaseConfigured();
  const user = supabaseConfigured ? await getAuthenticatedUser() : null;

  return (
    <AcceptInvitationCard
      token={rawToken}
      tokenFormatValid={tokenFormatValid}
      userEmail={user?.email ?? null}
      emailVerified={Boolean(user?.email_confirmed_at)}
      supabaseConfigured={supabaseConfigured}
    />
  );
}

export default function AcceptInvitePage({
  searchParams,
}: AcceptInvitePageProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <BrandLogo href="/dashboard" />
        </div>

        <Suspense fallback={<Skeleton className="h-64 w-full rounded-2xl" />}>
          <AcceptInviteContent searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
