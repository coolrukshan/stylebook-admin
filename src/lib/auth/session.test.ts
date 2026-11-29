// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const order: string[] = [];
const getIronSession = vi.fn();
vi.mock("next/cache", () => ({ io: vi.fn(async () => void order.push("io")) }));
vi.mock("next/headers", () => ({ cookies: vi.fn(async () => (order.push("cookies"), "store")) }));
vi.mock("next/server", () => ({ connection: vi.fn(async () => {}) }));
vi.mock("iron-session", () => ({ getIronSession: (...a: unknown[]) => getIronSession(...a) }));
const { getAccessToken, getSession, isSessionActive } = await import("./session");

const live = { accessToken: "t", expiresAt: Date.now() + 60_000, lastActiveAt: Date.now() };

beforeEach(() => {
  order.length = 0;
  getIronSession.mockReset().mockImplementation(async () => (order.push("read"), live));
});

describe("session", () => {
  // iron-session reads the clock, which a prefetch prerender must never reach.
  it("leaves the prerender before the cookie is unsealed", async () => {
    await getSession();
    expect(order).toEqual(["cookies", "io", "read"]);
    expect(getIronSession.mock.calls[0][0]).toBe("store");
  });

  it("returns the token for a live or idle session only", async () => {
    expect(await getAccessToken()).toBe("t");
    expect(await isSessionActive()).toBe(true);
    getIronSession.mockResolvedValue({ ...live, lastActiveAt: 0 });
    expect(await getAccessToken()).toBe("t");
    expect(await isSessionActive()).toBe(false);
    getIronSession.mockResolvedValue({ ...live, expiresAt: 1 });
    expect(await getAccessToken()).toBeNull();
    getIronSession.mockResolvedValue({});
    expect(await getAccessToken()).toBeNull();
  });
});
