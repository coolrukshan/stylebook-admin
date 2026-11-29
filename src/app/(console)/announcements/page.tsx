import { ComingSoon } from "@/components/sb/coming-soon";
import { TopBar } from "@/components/sb/top-bar";
import { requirePermission } from "@/lib/auth/require-role";

export default async function AnnouncementsPage() {
  await requirePermission("announcements.view");
  return (
    <>
      <TopBar title="Announcements" />
      <ComingSoon message="Announcements can't be sent from the console yet." />
    </>
  );
}
