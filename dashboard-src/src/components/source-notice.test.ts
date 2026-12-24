import { describe, expect, it } from "vitest";
import { needsSourceNotice } from "./data-source-state";
import type { DataSourceState } from "@/lib/data-runtime";

const state = (patch: Partial<DataSourceState>): DataSourceState => ({
  id: "news",
  phase: "success",
  health: "normal",
  fromCache: false,
  attempt: 0,
  data: { companies: { NVDA: {} } },
  ...patch,
});

describe("needsSourceNotice", () => {
  it("정상 자료는 표시하지 않는다", () => {
    expect(needsSourceNotice(state({}))).toBe(false);
  });

  it("오류·빈 자료·지연은 표시한다", () => {
    expect(needsSourceNotice(state({ phase: "error" }))).toBe(true);
    expect(needsSourceNotice(state({ data: { companies: {} } }))).toBe(true);
    expect(needsSourceNotice(state({ health: "delayed" }))).toBe(true);
  });

  it("새로 받는 중에는 지연으로 알리지 않는다", () => {
    expect(
      needsSourceNotice(state({ phase: "refreshing", health: "delayed" })),
    ).toBe(false);
  });

  it("시장 지연은 기준일 안내와 겹치므로 빼고, 시장 오류는 표시한다", () => {
    const stock = {
      t: "NVDA", n: "NVIDIA", sec: "Technology",
      c: 10, pc: 1, dv: 100, dvp: 90, a5: 90, a20: 90, a60: 90, mc: 1_000,
    };
    const market = { id: "market", data: { stocks: [stock] } } as const;
    expect(needsSourceNotice(state({ ...market, health: "delayed" }))).toBe(false);
    expect(needsSourceNotice(state({ ...market, phase: "error" }))).toBe(true);
  });
});
