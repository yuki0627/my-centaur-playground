import { expect, test } from "vitest";
import { type Coupon, discountYen } from "../src/index.js";

test("定額クーポンは額面どおりに割り引く", () => {
  expect(discountYen(1000, { kind: "fixed", amountYen: 300 })).toBe(300);
});

test("定率クーポンは小計に率をかけて割り引く", () => {
  expect(discountYen(1000, { kind: "percent", ratePercent: 10 })).toBe(100);
});

test("定率の割引額の1円未満を切り捨てる", () => {
  expect(discountYen(199, { kind: "percent", ratePercent: 10 })).toBe(19);
});

test("定率1%でも1円未満なら割引は0円", () => {
  expect(discountYen(99, { kind: "percent", ratePercent: 1 })).toBe(0);
});

test("定率100%は小計全額を割り引く", () => {
  expect(discountYen(1234, { kind: "percent", ratePercent: 100 })).toBe(1234);
});

test("定額が小計と同じなら小計全額を割り引く", () => {
  expect(discountYen(500, { kind: "fixed", amountYen: 500 })).toBe(500);
});

test("定額が小計を超えても割引は小計で止まる", () => {
  expect(discountYen(500, { kind: "fixed", amountYen: 1000 })).toBe(500);
});

test("小計0円なら割引も0円", () => {
  expect(discountYen(0, { kind: "fixed", amountYen: 100 })).toBe(0);
  expect(discountYen(0, { kind: "percent", ratePercent: 50 })).toBe(0);
});

test.each([0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
  "定額クーポンの額が %s ならエラーになる",
  (amountYen) => {
    expect(() => discountYen(1000, { kind: "fixed", amountYen }))
      .toThrow("定額クーポンは1円以上の整数にしてください");
  },
);

test.each([0, 101, -10, 12.5, Number.NaN])(
  "定率クーポンの率が %s ならエラーになる",
  (ratePercent) => {
    expect(() => discountYen(1000, { kind: "percent", ratePercent }))
      .toThrow("定率クーポンは1から100までの整数にしてください");
  },
);

test.each([-1, 10.5, Number.NaN])("小計が %s ならエラーになる", (subtotalYen) => {
  expect(() => discountYen(subtotalYen, { kind: "fixed", amountYen: 100 }))
    .toThrow("小計は0円以上の整数にしてください");
});

test("種類が fixed でも percent でもないクーポンはエラーになる", () => {
  const typo = { kind: "fixd", amountYen: 300 } as unknown as Coupon;

  expect(() => discountYen(1000, typo))
    .toThrow("クーポンの種類は fixed か percent にしてください");
});
