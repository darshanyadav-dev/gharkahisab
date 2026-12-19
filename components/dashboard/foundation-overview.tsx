import Link from "next/link";
import {
  ArrowRight,
  CheckCheck,
  HandCoins,
  Receipt,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { FAMILY_ROLE_LABELS } from "@/lib/validations/household";
import type { FamilyRole } from "@/types";

interface FoundationOverviewProps {
  householdName?: string;
  userRole?: FamilyRole;
  memberName?: string;
}

const householdSections = [
  {
    title: "Money Received",
    description:
      "Track cash and digital money given and received between family members.",
    href: "/received",
    icon: HandCoins,
    badge: "Milestone 4",
  },
  {
    title: "Expenses",
    description:
      "Record everyday household spending with clear notes and receipts.",
    href: "/expenses",
    icon: Receipt,
    badge: "Milestone 5",
  },
  {
    title: "Confirmations",
    description:
      "Confirm money handovers so both giver and receiver have a shared record.",
    href: "/confirmations",
    icon: CheckCheck,
    badge: "Milestone 4",
  },
  {
    title: "Family",
    description:
      "View family members and manage invitations for Father, Mother, and Son.",
    href: "/family",
    icon: Users,
    badge: "Active",
  },
];

export function FoundationOverview({
  householdName,
  userRole,
  memberName,
}: FoundationOverviewProps) {
  return (
    <div className="space-y-6">
      <Card className="border-primary/20 bg-secondary/50 shadow-xs">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <StatusBadge
              label={userRole ? FAMILY_ROLE_LABELS[userRole] : "Family Member"}
              tone="info"
            />
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
              <ShieldCheck className="size-4" aria-hidden="true" />
              Shared Household Transparency
            </span>
          </div>
          <CardTitle className="mt-2 text-xl text-foreground sm:text-2xl">
            {memberName ? `Welcome, ${memberName}` : "Welcome to GharKaHisab"}
          </CardTitle>
          <CardDescription className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {householdName
              ? `You are viewing ${householdName}'s shared household notebook. Live balances and handover tracking will appear in Milestone 3+.`
              : "Your shared household finance notebook is ready."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3 pt-1">
          <Button
            render={<Link href="/family" />}
            size="lg"
            className="min-h-11 px-5 text-base"
          >
            Manage Family & Invites
            <ArrowRight className="ml-1.5 size-4" aria-hidden="true" />
          </Button>
          <Button
            render={<Link href="/settings" />}
            variant="outline"
            size="lg"
            className="min-h-11 bg-card px-5 text-base"
          >
            Account Settings
          </Button>
        </CardContent>
      </Card>

      <section aria-labelledby="sections-heading" className="space-y-3">
        <h2
          id="sections-heading"
          className="text-base font-semibold text-foreground sm:text-lg"
        >
          Household Sections
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {householdSections.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Card className="h-full transition-colors group-hover:border-primary/40 group-hover:bg-secondary/20">
                  <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0 pb-2">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                      <Icon className="size-5" aria-hidden="true" />
                    </div>
                    <StatusBadge
                      label={item.badge}
                      tone={item.badge === "Active" ? "success" : "neutral"}
                    />
                  </CardHeader>
                  <CardContent className="space-y-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-semibold text-foreground">
                        {item.title}
                      </h3>
                      <ArrowRight
                        className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="summary-heading" className="space-y-3">
        <h2
          id="summary-heading"
          className="text-base font-semibold text-foreground sm:text-lg"
        >
          Household Summary
        </h2>
        <EmptyState
          icon={Wallet}
          milestoneLabel="Available in Milestone 3"
          title="No financial records connected yet"
          description="This feature will be available in a later development milestone. Live household balances, handover confirmations, and transaction history will appear here once financial modules are connected."
        />
      </section>
    </div>
  );
}
