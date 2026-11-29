import { ComingSoon } from "@/components/sb/coming-soon";
import { TopBar } from "@/components/sb/top-bar";
import { requirePermission } from "@/lib/auth/require-role";

export default async function ModerationPage() {
  await requirePermission("moderation.act");
  return (
    <>
      <TopBar title="Moderation" />
      <ComingSoon message="Reported items can't be reviewed in the console yet." />
    </>
  );
}
