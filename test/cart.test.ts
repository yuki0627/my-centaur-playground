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

test("定率クーポンは消費税の前に小計から引く", () => {
  const items = [{ name: "ノート", unitPriceYen: 199, quantity: 1 }];

  // 税の前に割引：199 - 19 = 180、税 18 → 198（税の後に割引だと 218 - 21 = 197）
  expect(total(items, 10, { kind: "percent", ratePercent: 10 })).toBe(198);
});

test("定額クーポンは消費税の前に小計から引く", () => {
  const items = [{ name: "本", unitPriceYen: 1000, quantity: 1 }];

  expect(total(items, 10, { kind: "fixed", amountYen: 300 })).toBe(770);
});

test("割引後の課税対象額にかかる消費税も1円未満を切り捨てる", () => {
  const items = [{ name: "ペン", unitPriceYen: 219, quantity: 1 }];

  // 219 - 10 = 209、税 8% は 16.72 → 16
  expect(total(items, 8, { kind: "fixed", amountYen: 10 })).toBe(225);
});

test("クーポンが小計を超えると税込合計は0円になる", () => {
  const items = [{ name: "あめ", unitPriceYen: 100, quantity: 5 }];

  expect(total(items, 10, { kind: "fixed", amountYen: 1000 })).toBe(0);
});

test("おかしなクーポンを渡すと税込合計の計算もエラーになる", () => {
  const items = [{ name: "あめ", unitPriceYen: 100, quantity: 1 }];

  expect(() => total(items, 10, { kind: "percent", ratePercent: 0 }))
    .toThrow("定率クーポンは1から100までの整数にしてください");
});

test("クーポンを渡さないときは割引の確認を通らず、これまでどおり計算する", () => {
  // 単価が小数でもクーポンなしならエラーにしない（クーポン追加前と同じ動き）
  const items = [{ name: "量り売り", unitPriceYen: 99.5, quantity: 1 }];

  expect(total(items, 10)).toBe(108.5);
});

test("クーポンに null を渡すとクーポンなしと同じに計算する", () => {
  const items = [{ name: "本", unitPriceYen: 1000, quantity: 1 }];

  expect(total(items, 10, null)).toBe(total(items, 10));
});
