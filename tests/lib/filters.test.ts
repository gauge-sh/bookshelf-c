import { describe, expect, it } from "vitest";
import {
  describeQuery,
  firstValue,
  isFiltered,
  isSort,
  parseBookQuery,
  SORT_LABELS,
  SORTS,
  toQueryString,
  withParam,
  withSort,
} from "@/lib/filters";

describe("firstValue", () => {
  it("unwraps repeated params", () => {
    expect(firstValue(["a", "b"])).toBe("a");
    expect(firstValue("a")).toBe("a");
  });

  it("treats blank as absent", () => {
    expect(firstValue("   ")).toBeNull();
    expect(firstValue(undefined)).toBeNull();
    expect(firstValue([])).toBeNull();
  });
});

describe("parseBookQuery", () => {
  it("reads the filters it knows", () => {
    expect(parseBookQuery({ status: "reading", tag: "essays", sort: "title" })).toEqual({
      status: "reading",
      shelf: null,
      tag: "essays",
      q: null,
      sort: "title",
    });
  });

  it("drops a status it does not recognise", () => {
    expect(parseBookQuery({ status: "skimming" }).status).toBeNull();
  });

  it("falls back to the default sort", () => {
    expect(parseBookQuery({}).sort).toBe("recent");
    expect(parseBookQuery({ sort: "sideways" }).sort).toBe("recent");
  });
});

describe("toQueryString", () => {
  it("is empty for the default view", () => {
    expect(toQueryString(parseBookQuery({}))).toBe("");
  });

  it("leaves the default sort out", () => {
    expect(toQueryString(parseBookQuery({ status: "reading" }))).toBe("?status=reading");
  });

  it("encodes a free-text search", () => {
    expect(toQueryString(parseBookQuery({ q: "le guin" }))).toBe("?q=le+guin");
  });
});

describe("withParam and withSort", () => {
  const query = parseBookQuery({ status: "reading", tag: "essays" });

  it("replaces one filter and keeps the rest", () => {
    expect(withParam(query, "status", "finished")).toBe(
      "?status=finished&tag=essays",
    );
  });

  it("clears a filter with null", () => {
    expect(withParam(query, "status", null)).toBe("?tag=essays");
  });

  it("swaps the sort without touching the filters", () => {
    expect(withSort(query, "title")).toBe("?status=reading&tag=essays&sort=title");
  });
});

describe("isFiltered and describeQuery", () => {
  it("knows when nothing is filtered", () => {
    expect(isFiltered(parseBookQuery({}))).toBe(false);
    expect(isFiltered(parseBookQuery({ sort: "title" }))).toBe(false);
    expect(isFiltered(parseBookQuery({ q: "x" }))).toBe(true);
  });

  it("describes the active filters", () => {
    expect(describeQuery(parseBookQuery({ status: "reading", q: "time" }))).toBe(
      'reading · "time"',
    );
  });
});

describe("sorts", () => {
  it("labels every sort", () => {
    for (const sort of SORTS) {
      expect(isSort(sort)).toBe(true);
      expect(SORT_LABELS[sort]).toBeTruthy();
    }
  });
});
