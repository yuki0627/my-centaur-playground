import { expect, test } from "vitest";
import { subtotal, taxYen, total } from "../src/index.js";

test("空のかごは小計も税込合計も0円になる", () => {
  expect(subtotal([])).toBe(0);
  expect(total([], 10)).toBe(0);
});

test("複数商品の小計にそれぞれの数量を反映する", () => {
  const items = [
    { name: "りんご", unitPriceYen: 120, quantity: 2 },
    { name: "みかん", unitPriceYen: 80, quantity: 3 },
  ];

  expect(subtotal(items)).toBe(480);
});

test("消費税の1円未満を切り捨てる", () => {
  expect(taxYen(199, 8)).toBe(15);
});

test("小計に一度だけ課税して税込合計を計算する", () => {
  const items = [
    { name: "あめ", unitPriceYen: 15, quantity: 1 },
    { name: "ガム", unitPriceYen: 25, quantity: 1 },
  ];

  expect(total(items, 10)).toBe(44);
});

test("単価が0円の商品も小計に含められる", () => {
  expect(subtotal([{ name: "試供品", unitPriceYen: 0, quantity: 2 }])).toBe(0);
});

test("数量が0の商品はエラーになる", () => {
  expect(() => subtotal([{ name: "りんご", unitPriceYen: 120, quantity: 0 }]))
    .toThrow("数量は0より大きくしてください");
});

test("数量が負の商品はエラーになる", () => {
  expect(() => subtotal([{ name: "りんご", unitPriceYen: 120, quantity: -1 }]))
    .toThrow("数量は0より大きくしてください");
});

test("単価が負の商品はエラーになる", () => {
  expect(() => subtotal([{ name: "りんご", unitPriceYen: -1, quantity: 1 }]))
    .toThrow("単価は0円以上にしてください");
});
