import { describe, expect, it } from "vitest";
import { editPath, normalizeWikiHref, readRouteTitle, titleIssue, wikiPath } from "./title";

function pageParamFromHref(href: string): string {
  const segment = href.split("?")[0]?.split("#")[0]?.split("/").pop() ?? "";
  return encodeURIComponent(decodeURIComponent(segment));
}

describe("wiki link round trip", () => {
  it("returns the original title after a link is read as a page param", () => {
    for (const title of ["대문", "테스트문서", "100%", "a b", "C++"]) {
      for (const href of [wikiPath(title), editPath(title)]) {
        expect(readRouteTitle(pageParamFromHref(href))).toBe(title);
        expect(normalizeWikiHref(href)).toBe(href);
      }
    }
    expect(wikiPath("대문")).toBe("/w/%EB%8C%80%EB%AC%B8");
    expect(wikiPath("대문")).not.toContain("%25");
  });

  it("does not encode an already encoded wiki href a second time", () => {
    const href = wikiPath("대문");
    const segment = href.slice("/w/".length);
    expect(wikiPath(segment)).toContain("%25");
    expect(normalizeWikiHref(href)).toBe("/w/%EB%8C%80%EB%AC%B8");
    expect(normalizeWikiHref(`/edit/${segment}#section`)).toBe(`/edit/${segment}#section`);
    expect(normalizeWikiHref(wikiPath("100%"))).toBe("/w/100%25");
    expect(normalizeWikiHref(wikiPath("a b"))).toBe("/w/a%20b");
    expect(normalizeWikiHref("/w/대문")).toBe(wikiPath("대문"));
  });

  it("explains empty, long, and forbidden titles in Korean", () => {
    expect(titleIssue("")).toBe("문서 제목을 입력해 주세요.");
    expect(titleIssue("   ")).toBe("문서 제목을 입력해 주세요.");
    expect(titleIssue("a\\b")).toBe("문서 제목에 사용할 수 없는 문자가 있습니다.");
    expect(titleIssue("a/b")).toBe("문서 제목에 사용할 수 없는 문자가 있습니다.");
    expect(titleIssue("가".repeat(201))).toBe("문서 제목이 너무 깁니다.");
    expect(titleIssue("대문")).toBeNull();
    expect(titleIssue("100%")).toBeNull();
    expect(titleIssue("C++")).toBeNull();
    expect(titleIssue("a b")).toBeNull();
  });
});
