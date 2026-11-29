import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { axeViolations } from "@/test/axe";
import type { ApplicationDetail as Detail } from "../schemas";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  useSelectedLayoutSegment: () => null,
}));
vi.mock("../actions", () => ({ approveApplication: vi.fn(), rejectApplication: vi.fn(), requestApplicationInfo: vi.fn() }));
const { ApplicationDetail } = await import("./application-detail");
const { ApplicationList } = await import("./application-list");

const app = (p: Partial<Detail> = {}): Detail => ({
  id: "a1",
  salon_name: "Glow Studio",
  owner_name: "Owner Name",
  status: "pending",
  submitted_at: "2026-11-20T04:00:00Z",
  documents: [],
  history: [],
  ...p,
});
const detail = (p: Partial<Detail> = {}) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ApplicationDetail app={app(p)} nextId={null} />
    </QueryClientProvider>,
  );
const requested = { decided_by_name: "Dinusha", decided_at: "2026-11-21T04:00:00Z", reason: "Send a clearer licence" };
const buttons = () => ["Approve", "Request info", "Reject"].filter((name) => screen.queryByRole("button", { name }));

describe("ApplicationDetail", () => {
  it("shows what was requested and lets it be approved or rejected", async () => {
    const { container } = detail({ status: "info_requested", ...requested });
    expect(screen.getByText("Waiting for the salon to send more information")).toBeInTheDocument();
    expect(screen.getByText(/Requested by Dinusha .* Send a clearer licence/)).toBeInTheDocument();
    expect(buttons()).toEqual(["Approve", "Reject"]);
    expect(screen.queryByText(/Read only/)).not.toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });

  it("offers all three decisions on a pending application, without the waiting note", () => {
    detail({ ...requested }); // resubmitted: the earlier request is still on the record
    expect(buttons()).toEqual(["Approve", "Request info", "Reject"]);
    expect(screen.queryByText(/Waiting for the salon/)).not.toBeInTheDocument();
  });

  it.each(["approved", "rejected"])("is read only when %s", (status) => {
    detail({ status, ...requested });
    expect(buttons()).toEqual([]);
    expect(screen.getByText(/Read only\. Decided by Dinusha/)).toBeInTheDocument();
  });
});

describe("ApplicationList", () => {
  it("names and titles the waiting list", () => {
    render(
      <ApplicationList
        label="Applications waiting for information"
        heading="Waiting for information"
        items={[app({ status: "info_requested" })]}
        hasMore={false}
      />,
    );
    const list = screen.getByRole("navigation", { name: "Applications waiting for information" });
    expect(within(list).getByRole("heading", { name: "Waiting for information" })).toBeInTheDocument();
    expect(within(list).getByRole("link", { name: /Glow Studio/ })).toHaveAttribute("href", "/applications/a1");
  });
});
