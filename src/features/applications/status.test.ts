import { describe, expect, it } from "vitest";
import { allowedActions } from "./status";

describe("allowedActions", () => {
  it("follows the API's transition table", () => {
    expect(allowedActions("pending")).toEqual(["approve", "request_info", "reject"]);
    expect(allowedActions("info_requested")).toEqual(["approve", "reject"]);
    expect(allowedActions("INFO_REQUESTED")).toEqual(["approve", "reject"]);
  });
  it.each(["approved", "rejected", "something_new", ""])("allows nothing for %j", (status) => {
    expect(allowedActions(status)).toEqual([]);
  });
});
