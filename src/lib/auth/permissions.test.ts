import { describe, expect, it } from "vitest";
import { apiForms, canExportAudit, hasPermission, PERMISSION_KEYS, type PermissionKey } from "./permissions";

describe("hasPermission", () => {
  it("denies anonymous", () => {
    expect(hasPermission(null, "audit.view")).toBe(false);
  });
  it("grants everything to super_admin", () => {
    for (const k of PERMISSION_KEYS) {
      expect(hasPermission({ role: "super_admin", permissions: [] }, k)).toBe(true);
    }
  });
  const cases: Array<[PermissionKey, string[]]> = [
    ["dashboard.view", ["reports.read", "reports:read"]],
    ["users.view", ["users.read", "users:read"]],
    ["disputes.view", ["disputes.read", "disputes:read"]],
    ["salons.view", ["salons.read", "salons:read"]],
    ["salon_application.approve", ["applications.decide", "applications:decide"]],
    ["user.suspend", ["users.suspend", "users:suspend"]],
    ["bank_account.reveal", ["payouts.manage", "payouts:manage", "payouts:write"]],
    ["payout_account.verify", ["payouts.manage", "payouts:write"]],
    ["payout_run.approve", ["payouts.manage", "payouts:write"]],
    ["dispute.decide", ["disputes.decide", "disputes:decide", "disputes:write"]],
    ["fees.view", ["fees.read", "fees:read", "fees.manage", "fees:write"]],
    ["fees.change", ["fees.manage", "fees:manage", "fees:write"]],
    ["moderation.act", ["moderation.decide", "moderation:decide"]],
    ["admin.manage", []], // Super admin only
    ["audit.view", ["audit.read", "audit:read"]],
    ["engagement.view", ["engagement.read", "engagement:read", "engagement.manage", "engagement:manage"]],
    ["engagement.edit", ["engagement.manage", "engagement:manage"]],
    ["reports.view", ["reports.read", "reports:read"]],
    ["tickets.view", ["tickets.read", "tickets:read", "tickets.manage", "tickets:manage"]],
    ["catalogue.view", ["catalogue.read", "catalogue:read", "catalogue.manage", "catalogue:manage"]],
    ["announcements.view", ["settings.read", "settings:read", "settings.manage", "settings:manage"]],
  ];

  it("has a case for every console key", () => {
    expect(cases.map(([k]) => k).sort()).toEqual([...PERMISSION_KEYS].sort());
  });

  it.each(cases)("grants %s for each API string", (key, strings) => {
    const role = key === "reports.view" ? "finance" : "admin"; // role-limited key
    for (const p of strings) expect(hasPermission({ role, permissions: [p] }, key)).toBe(true);
  });

  it.each([
    ["salon_application.approve", "applications.approve"],
    ["salon_application.approve", "applications.read"],
    ["payout_account.verify", "payouts.write"],
    ["payout_account.verify", "payouts.read"],
    ["fees.change", "fees.write"],
    ["fees.change", "fees.read"],
    ["moderation.act", "moderation.write"],
    ["admin.manage", "roles.manage"],
    ["admin.manage", "roles:manage"],
    ["engagement.edit", "engagement.write"],
    ["engagement.edit", "engagement.read"],
    ["user.suspend", "users.write"],
    ["reports.view", "reports.read"], // role "admin": limited to Finance
    ["tickets.view", "users.read"],
    ["catalogue.view", "salons.read"],
    ["announcements.view", "engagement.manage"],
  ] as Array<[PermissionKey, string]>)("does not grant %s for %s", (key, p) => {
    expect(hasPermission({ role: "admin", permissions: [p] }, key)).toBe(false);
  });
});

describe("canExportAudit", () => {
  it("needs audit.read and the Super admin or Finance role", () => {
    expect(canExportAudit({ role: "super_admin", permissions: [] })).toBe(true);
    expect(canExportAudit({ role: "finance", permissions: ["audit.read"] })).toBe(true);
    expect(canExportAudit({ role: "finance", permissions: [] })).toBe(false);
    expect(canExportAudit({ role: "support", permissions: ["audit.read"] })).toBe(false);
    expect(canExportAudit(null)).toBe(false);
  });
});

describe("role limits", () => {
  it("keeps financial reports to Finance and Super admin, but not the dashboard", () => {
    const support = { role: "support", permissions: ["reports.read"] };
    expect(hasPermission(support, "reports.view")).toBe(false);
    expect(hasPermission(support, "dashboard.view")).toBe(true);
    expect(hasPermission({ role: "finance", permissions: [] }, "reports.view")).toBe(false);
  });
});

describe("apiForms", () => {
  it("replaces every dot in the colon form, as the API does", () => {
    expect(apiForms("partners.accounts.manage")).toEqual(["partners.accounts.manage", "partners:accounts:manage"]);
    expect(apiForms("search")).toEqual(["search"]);
  });
});
