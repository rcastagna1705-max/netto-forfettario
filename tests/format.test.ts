import { describe, expect, it } from "vitest";
import { leggiImporto } from "@/lib/format";

describe("leggiImporto", () => {
  it("legge i formati italiani", () => {
    expect(leggiImporto("30.000")).toBe(30000);
    expect(leggiImporto("30000,50")).toBe(30000.5);
    expect(leggiImporto("€ 1.234,5")).toBe(1234.5);
    expect(leggiImporto("12.5")).toBe(12.5);
    expect(leggiImporto("")).toBe(0);
    expect(leggiImporto("-200")).toBe(-200);
    expect(Number.isNaN(leggiImporto("abc"))).toBe(true);
  });
});
