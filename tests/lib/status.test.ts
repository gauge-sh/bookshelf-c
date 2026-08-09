import { describe, expect, it } from "vitest";
import {
  isActive,
  isClosed,
  isStatus,
  nextStatus,
  statusLabel,
  statusRank,
  STATUSES,
  statusTone,
} from "@/lib/status";

describe("isStatus", () => {
  it("accepts the four statuses", () => {
    for (const status of STATUSES) expect(isStatus(status)).toBe(true);
  });

  it("rejects anything else", () => {
    expect(isStatus("reading-now")).toBe(false);
    expect(isStatus("")).toBe(false);
  });
});

describe("statusLabel", () => {
  it("writes the status out", () => {
    expect(statusLabel("want-to-read")).toBe("Want to read");
    expect(statusLabel("finished")).toBe("Finished");
  });

  it("passes an unknown status straight through", () => {
    expect(statusLabel("lost")).toBe("lost");
  });
});

describe("statusTone", () => {
  it("gives every status a class", () => {
    for (const status of STATUSES) expect(statusTone(status)).toContain("bg-");
  });

  it("falls back for an unknown status", () => {
    expect(statusTone("lost")).toBe(statusTone("want-to-read"));
  });
});

describe("statusRank", () => {
  it("puts what is in progress first", () => {
    expect(statusRank("reading")).toBeLessThan(statusRank("want-to-read"));
    expect(statusRank("finished")).toBeLessThan(statusRank("abandoned"));
  });

  it("sorts unknown statuses last", () => {
    expect(statusRank("lost")).toBeGreaterThan(statusRank("abandoned"));
  });
});

describe("nextStatus", () => {
  it("walks the usual path", () => {
    expect(nextStatus("want-to-read")).toBe("reading");
    expect(nextStatus("reading")).toBe("finished");
  });

  it("loops back round from the closed states", () => {
    expect(nextStatus("finished")).toBe("want-to-read");
    expect(nextStatus("abandoned")).toBe("want-to-read");
  });
});

describe("isActive and isClosed", () => {
  it("splits the statuses in two", () => {
    expect(isActive("reading")).toBe(true);
    expect(isActive("finished")).toBe(false);
    expect(isClosed("finished")).toBe(true);
    expect(isClosed("abandoned")).toBe(true);
    expect(isClosed("want-to-read")).toBe(false);
  });
});
