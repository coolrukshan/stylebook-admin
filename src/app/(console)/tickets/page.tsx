import { ComingSoon } from "@/components/sb/coming-soon";
import { TopBar } from "@/components/sb/top-bar";
import { requirePermission } from "@/lib/auth/require-role";

export default async function TicketsPage() {
  await requirePermission("tickets.view");
  return (
    <>
      <TopBar title="Support tickets" />
      <ComingSoon message="Tickets can't be handled in the console yet." />
    </>
  );
}
