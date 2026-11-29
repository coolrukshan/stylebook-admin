import { ComingSoon } from "@/components/sb/coming-soon";
import { TopBar } from "@/components/sb/top-bar";
import { requirePermission } from "@/lib/auth/require-role";

export default async function ReportsPage() {
  await requirePermission("reports.view");
  return (
    <>
      <TopBar title="Financial reports" />
      <ComingSoon message="Reports and CSV downloads aren't available yet." />
    </>
  );
}
