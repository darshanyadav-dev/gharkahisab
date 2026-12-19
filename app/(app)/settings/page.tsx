import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { SettingsView } from "@/components/settings/settings-view";
import { getAuthenticatedUser, getCurrentProfile } from "@/lib/auth/session";
import {
  getCurrentHousehold,
  getCurrentMembership,
} from "@/lib/households/queries";

export const metadata: Metadata = {
  title: "Settings",
};

export default async function SettingsPage() {
  const [user, profile, household, membership] = await Promise.all([
    getAuthenticatedUser(),
    getCurrentProfile(),
    getCurrentHousehold(),
    getCurrentMembership(),
  ]);

  if (!user) {
    redirect("/login?next=/settings");
  }

  if (!household || !membership) {
    redirect("/onboarding");
  }

  const safeProfile = profile ?? {
    id: user.id,
    full_name: user.email?.split("@")[0] ?? "Family Member",
    email: user.email ?? "",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Manage your profile, password recovery, and session."
      />
      <SettingsView
        profile={safeProfile}
        email={user.email ?? ""}
        household={household}
        membership={membership}
      />
    </div>
  );
}
