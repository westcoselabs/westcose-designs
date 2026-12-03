import approval from "@/content/release-approval.json";

export type ReleaseApproval = typeof approval;
/** A switch never grants content or operational approval. Evidence is recorded separately. */
export function releaseApproved(value: ReleaseApproval = approval) {
  return (
    value.status === "approved" &&
    Boolean(value.approvedBy.trim()) &&
    Number.isFinite(Date.parse(value.approvedAt)) &&
    Object.keys(approval.checks).every((key) => {
      const check = value.checks[key as keyof typeof value.checks];
      return check?.status === "passed" && Boolean(check.evidence.trim());
    })
  );
}
