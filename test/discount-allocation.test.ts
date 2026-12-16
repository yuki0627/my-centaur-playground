import { expect, test } from "vitest";
import { allocateDiscountYen } from "../src/discount-allocation.js";

test("小計が同じなら割引額を半分ずつに分ける", () => {
  expect(allocateDiscountYen(300, { standard: 1000, reduced: 1000 }))
    .toEqual({ standard: 150, reduced: 150 });
});

test("軽減側の1円未満は切り捨て、残りを標準側に回す", () => {
  expect(allocateDiscountYen(100, { standard: 200, reduced: 100 }))
    .toEqual({ standard: 67, reduced: 33 });
});

test("一方の税率しかなければ割引額は全部そちらに回す", () => {
  expect(allocateDiscountYen(100, { standard: 500, reduced: 0 }))
    .toEqual({ standard: 100, reduced: 0 });
  expect(allocateDiscountYen(100, { standard: 0, reduced: 500 }))
    .toEqual({ standard: 0, reduced: 100 });
});

test("割引額が小計と同じなら税率ごとの小計をそのまま引く", () => {
  expect(allocateDiscountYen(300, { standard: 200, reduced: 100 }))
    .toEqual({ standard: 200, reduced: 100 });
});

test("割引額0円なら両方0円", () => {
  expect(allocateDiscountYen(0, { standard: 200, reduced: 100 }))
    .toEqual({ standard: 0, reduced: 0 });
});

test("小計0円なら両方0円", () => {
  expect(allocateDiscountYen(0, { standard: 0, reduced: 0 }))
    .toEqual({ standard: 0, reduced: 0 });
});

test("按分の合計は割引額と同じで、どちらも税率ごとの小計を超えない", () => {
  const MAX_SUBTOTAL_YEN = 50;
  for (let standard = 0; standard <= MAX_SUBTOTAL_YEN; standard += 1) {
    for (let reduced = 0; reduced <= MAX_SUBTOTAL_YEN; reduced += 1) {
      for (let discount = 0; discount <= standard + reduced; discount += 1) {
        const shares = allocateDiscountYen(discount, { standard, reduced });
        expect(shares.standard + shares.reduced).toBe(discount);
        expect(shares.standard).toBeGreaterThanOrEqual(0);
        expect(shares.reduced).toBeGreaterThanOrEqual(0);
        expect(shares.standard).toBeLessThanOrEqual(standard);
        expect(shares.reduced).toBeLessThanOrEqual(reduced);
      }
    }
  }
});

test.each([
  { standard: 99.5, reduced: 0.5 },
  { standard: -1, reduced: 100 },
  { standard: 100, reduced: Number.NaN },
  { standard: Number.POSITIVE_INFINITY, reduced: 0 },
])("税率ごとの小計が $standard と $reduced ならエラーになる", (subtotalsYen) => {
  expect(() => allocateDiscountYen(0, subtotalsYen))
    .toThrow("クーポンを使うときは税率ごとの小計を0円以上の整数にしてください");
});

test.each([-1, 1.5, 301, Number.NaN])("割引額が %s ならエラーになる", (discountYen) => {
  expect(() => allocateDiscountYen(discountYen, { standard: 200, reduced: 100 }))
    .toThrow("割引額は0円以上、小計以下の整数にしてください");
});
