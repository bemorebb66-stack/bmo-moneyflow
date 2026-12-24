import { describe, expect, it } from "vitest";
import { fmtMultiple } from "./format";

describe("fmtMultiple", () => {
  it("평균 대비 변화율을 평소의 몇 배인지로 바꾼다", () => {
    expect(fmtMultiple(0)).toBe("1.00배");
    expect(fmtMultiple(80)).toBe("1.80배");
    expect(fmtMultiple(-35)).toBe("0.65배");
    expect(fmtMultiple(776)).toBe("8.8배");
    expect(fmtMultiple(1306.49)).toBe("14.1배");
  });

  it("음수 배수와 지나치게 긴 숫자를 만들지 않는다", () => {
    expect(fmtMultiple(-120)).toBe("0.00배");
    expect(fmtMultiple(150_000)).toBe("1,501배");
  });
});
