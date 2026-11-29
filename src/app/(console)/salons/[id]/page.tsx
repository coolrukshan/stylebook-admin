import { ComingSoon } from "@/components/sb/coming-soon";
import { TopBar } from "@/components/sb/top-bar";
import { requirePermission } from "@/lib/auth/require-role";

export default async function SalonPage() {
  await requirePermission("salons.view");
  return (
    <>
      <TopBar title="Salon" />
      <ComingSoon message="Salon profiles and salon actions aren't available in the console yet." />
    </>
  );
}
