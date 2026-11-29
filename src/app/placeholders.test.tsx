import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { axeViolations } from "@/test/axe";

const requirePermission = vi.fn();
vi.mock("@/lib/auth/require-role", () => ({ requirePermission: (k: string) => requirePermission(k) }));
vi.mock("@/components/sb/top-bar", () => ({ TopBar: ({ title }: { title: string }) => <h1>{title}</h1> }));

const PAGES = [
  ["moderation.act", "Moderation", () => import("./(console)/moderation/page")],
  ["salons.view", "Salon", () => import("./(console)/salons/[id]/page")],
  ["reports.view", "Financial reports", () => import("./(console)/reports/page")],
  ["tickets.view", "Support tickets", () => import("./(console)/tickets/page")],
  ["catalogue.view", "Catalogue and settings", () => import("./(console)/catalogue/page")],
  ["announcements.view", "Announcements", () => import("./(console)/announcements/page")],
] as const;

// Braces matter: a function returned from beforeEach runs as a cleanup hook.
beforeEach(() => {
  requirePermission.mockReset().mockResolvedValue({});
});

describe("placeholder screens", () => {
  it.each(PAGES)("guards with %s and says the screen isn't ready", async (permission, title, load) => {
    const Page = (await load()).default;
    const { container } = render(await Page());
    expect(requirePermission).toHaveBeenCalledWith(permission);
    expect(screen.getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Coming soon" })).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
    expect(await axeViolations(container)).toEqual([]);
  });

  it.each(PAGES)("renders nothing when the %s guard refuses", async (_permission, _title, load) => {
    requirePermission.mockRejectedValue(new Error("forbidden"));
    const Page = (await load()).default;
    await expect(Page()).rejects.toThrow("forbidden");
  });
});
