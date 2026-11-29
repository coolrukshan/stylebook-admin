// @vitest-environment node
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { NAV_ITEMS } from "@/components/sb/nav-config";
import { TASKS } from "@/features/dashboard/tasks";
import { hrefFor, SEARCH_TYPES } from "@/features/search/group-results";

const ROOT = path.join(__dirname, "(console)");
const SAMPLE_ID = "sample-id";

/** Is there a page.tsx for this URL? Unknown segments may match a `[param]` folder. */
function hasPage(href: string): boolean {
  let dir = ROOT;
  for (const segment of href.split("/").filter(Boolean)) {
    const exact = path.join(dir, segment);
    if (existsSync(exact)) dir = exact;
    else {
      const dynamic = readdirSync(dir).find((d) => /^\[.+\]$/.test(d));
      if (segment !== SAMPLE_ID || !dynamic) return false;
      dir = path.join(dir, dynamic);
    }
  }
  return existsSync(path.join(dir, "page.tsx"));
}

describe("console links", () => {
  const links = [
    ...NAV_ITEMS.map((i) => i.href),
    ...TASKS.map((t) => t.href),
    ...SEARCH_TYPES.map((t) => hrefFor(t, SAMPLE_ID)).filter((h): h is string => h !== null),
  ];

  it.each([...new Set(links)])("%s has a page", (href) => {
    expect(hasPage(href)).toBe(true);
  });

  it("detects a missing page", () => {
    expect(hasPage("/nowhere")).toBe(false);
  });
});
