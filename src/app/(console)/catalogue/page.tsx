import { ComingSoon } from "@/components/sb/coming-soon";
import { TopBar } from "@/components/sb/top-bar";
import { requirePermission } from "@/lib/auth/require-role";

export default async function CataloguePage() {
  await requirePermission("catalogue.view");
  return (
    <>
      <TopBar title="Catalogue and settings" />
      <ComingSoon message="Catalogue and platform settings can't be edited here yet." />
    </>
  );
}
