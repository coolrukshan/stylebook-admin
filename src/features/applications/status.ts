/** `{action}` path segment of POST /v1/admin/applications/{id}/{action}. */
export const DECISION_ACTIONS = ["approve", "request_info", "reject"] as const;
export type DecisionAction = (typeof DECISION_ACTIONS)[number];

/**
 * New or resubmitted applications. The review queue, nav badge and dashboard
 * task count only these.
 */
export const ACTIONABLE_STATUS = "pending";

/** Paused until the salon resubmits, which returns the application to the queue. */
export const WAITING_STATUS = "info_requested";

/** Mirrors the API's transition table; the API still enforces it (409). */
const ALLOWED: Record<string, readonly DecisionAction[]> = {
  [ACTIONABLE_STATUS]: DECISION_ACTIONS,
  [WAITING_STATUS]: ["approve", "reject"],
};

/** Decisions available for a status; none for approved, rejected or unknown. */
export function allowedActions(status: string): readonly DecisionAction[] {
  return ALLOWED[status.toLowerCase()] ?? [];
}
