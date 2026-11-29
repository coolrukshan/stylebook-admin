import { Suspense } from "react";
import { SectionBoundary } from "@/components/sb/section-boundary";
import { TableSkeleton } from "@/components/sb/skeletons";
import { TopBar } from "@/components/sb/top-bar";
import { ApplicationList } from "@/features/applications/components/application-list";
import { sortOldestFirst } from "@/features/applications/next-selection";
import { getApplicationQueue, getWaitingApplications } from "@/features/applications/queries";
import { requirePermission } from "@/lib/auth/require-role";

async function Queue() {
  const queue = await getApplicationQueue();
  if (queue.items.length === 0) return null;
  return <ApplicationList items={sortOldestFirst(queue.items)} hasMore={Boolean(queue.next_cursor)} />;
}

async function Waiting() {
  const waiting = await getWaitingApplications();
  if (waiting.items.length === 0) return null;
  return (
    <ApplicationList
      label="Applications waiting for information"
      heading="Waiting for information"
      moreHint="The API returns the newest first, so older ones are not listed."
      items={sortOldestFirst(waiting.items)}
      hasMore={Boolean(waiting.next_cursor)}
    />
  );
}

export default async function ApplicationsLayout({ children }: { children: React.ReactNode }) {
  await requirePermission("salon_application.approve");
  return (
    <>
      <TopBar title="Salon applications" subtitle="Check documents before a salon goes live" />
      <div className="grid grid-cols-[360px_minmax(0,1fr)] items-start gap-6">
        {/* One column for both lists, so the detail stays on the right even when they are empty. */}
        <div className="space-y-4">
          <Suspense fallback={<TableSkeleton rows={5} columns={1} />}>
            <Queue />
          </Suspense>
          {/* Its own boundary: a failure here must not hide the review queue. */}
          <SectionBoundary title="Couldn't load applications waiting for information">
            <Suspense fallback={null}>
              <Waiting />
            </Suspense>
          </SectionBoundary>
        </div>
        <div>{children}</div>
      </div>
    </>
  );
}
