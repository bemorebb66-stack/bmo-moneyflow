import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("FilterBar", () => {
  it("선택한 버튼을 맞출 때 페이지 전체를 스크롤하지 않는다", async () => {
    const source = await readFile(
      resolve(import.meta.dirname, "filter-bar.tsx"),
      "utf8",
    );
    expect(source).not.toContain(".scrollIntoView(");
    expect(source).toContain("scroller.scrollTo(");
  });
});
