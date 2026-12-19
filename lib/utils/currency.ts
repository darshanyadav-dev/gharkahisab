/**
 * Formats an integer amount in paise as INR using Indian number grouping (en-IN).
 * Prepared for future milestones; no financial calculations are active in Milestone 1.
 */
export function formatPaiseToINR(paise: number): string {
  if (!Number.isInteger(paise)) {
    throw new Error("Monetary values must be integer paise.");
  }

  const isNegative = paise < 0;
  const absPaise = Math.abs(paise);
  const rupees = Math.floor(absPaise / 100);
  const remainingPaise = absPaise % 100;

  const formattedRupees = new Intl.NumberFormat("en-IN").format(rupees);
  const formattedPaise =
    remainingPaise > 0 ? `.${String(remainingPaise).padStart(2, "0")}` : "";

  return `${isNegative ? "-" : ""}₹${formattedRupees}${formattedPaise}`;
}
