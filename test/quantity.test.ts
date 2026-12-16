import { expect, test } from "vitest";
import { assertValidQuantity, MAX_QUANTITY } from "../src/quantity.js";

const QUANTITY_ERROR = "数量は1から99までの整数にしてください";

test("数量の上限は99", () => {
  expect(MAX_QUANTITY).toBe(99);
});

test.each([1, 2, 98, 99])("数量 %s は通る", (quantity) => {
  expect(() => assertValidQuantity(quantity)).not.toThrow();
});

test.each([0, -1, 100, 1e9, 1.5, 0.5, 98.9, NaN, Infinity, -Infinity])(
  "数量が %s ならエラーになる",
  (quantity) => {
    expect(() => assertValidQuantity(quantity)).toThrow(QUANTITY_ERROR);
  },
);
