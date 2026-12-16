import { expect, test } from "vitest";
import { TAX_RATE_PERCENT, taxRateOf } from "../src/tax-rate.js";

test("標準税率は10%、軽減税率は8%", () => {
  expect(TAX_RATE_PERCENT).toEqual({ standard: 10, reduced: 8 });
});

test("区分を省略すると標準税率になる", () => {
  expect(taxRateOf(undefined)).toBe("standard");
});

test.each(["standard", "reduced"])("区分 %s はそのまま使う", (value) => {
  expect(taxRateOf(value)).toBe(value);
});

test.each(["Standard", "", "zero", null, 8, 10, {}])("区分が %s ならエラーになる", (value) => {
  expect(() => taxRateOf(value)).toThrow("税率の区分は standard か reduced にしてください");
});
