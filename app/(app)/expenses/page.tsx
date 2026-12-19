import type { Metadata } from "next";
import { Receipt } from "lucide-react";
import { MilestoneSectionPage } from "@/components/dashboard/milestone-section-page";

export const metadata: Metadata = {
  title: "Expenses",
};

export default function ExpensesPage() {
  return (
    <MilestoneSectionPage
      title="Expenses"
      description="Track daily household spending by category and account."
      milestoneLabel="Placeholder — Future Milestone"
      icon={Receipt}
      emptyTitle="Expense tracking is not active yet"
      emptyDescription="This feature will be available in a later development milestone. You will be able to log household expenses, choose categories, and attach receipts here."
    />
  );
}
