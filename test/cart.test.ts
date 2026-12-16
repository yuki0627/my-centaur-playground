import { expect, test } from "vitest";
import {
  type CartItem,
  type Coupon,
  discountYen,
  subtotal,
  type TaxRate,
  taxYen,
  total,
} from "../src/index.js";

const QUANTITY_ERROR = "数量は1から99までの整数にしてください";

test("空のかごは小計も税込合計も0円になる", () => {
  expect(subtotal([])).toBe(0);
  expect(total([])).toBe(0);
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

  expect(total(items)).toBe(44);
});

test("単価が0円の商品も小計に含められる", () => {
  expect(subtotal([{ name: "試供品", unitPriceYen: 0, quantity: 2 }])).toBe(0);
});

test("数量が上限の99の商品は小計に含められる", () => {
  expect(subtotal([{ name: "りんご", unitPriceYen: 120, quantity: 99 }])).toBe(11880);
});

test.each([0, -1, 100, 1.5])("数量が %s の商品は、小計でも税込合計でもエラーになる", (quantity) => {
  const items = [
    { name: "みかん", unitPriceYen: 80, quantity: 1 },
    { name: "りんご", unitPriceYen: 120, quantity },
  ];
  expect(() => subtotal(items)).toThrow(QUANTITY_ERROR);
  expect(() => total(items)).toThrow(QUANTITY_ERROR);
});

test("単価が負の商品はエラーになる", () => {
  expect(() => subtotal([{ name: "りんご", unitPriceYen: -1, quantity: 1 }]))
    .toThrow("単価は0円以上にしてください");
});

test("1つの商品で数量も単価もおかしいときは、数量のエラーになる", () => {
  expect(() => subtotal([{ name: "りんご", unitPriceYen: -1, quantity: 100 }]))
    .toThrow(QUANTITY_ERROR);
});

test("定率クーポンは消費税の前に小計から引く", () => {
  const items = [{ name: "ノート", unitPriceYen: 199, quantity: 1 }];

  // 税の前に割引：199 - 19 = 180、税 18 → 198（税の後に割引だと 218 - 21 = 197）
  expect(total(items, { kind: "percent", ratePercent: 10 })).toBe(198);
});

test("定額クーポンは消費税の前に小計から引く", () => {
  const items = [{ name: "本", unitPriceYen: 1000, quantity: 1 }];

  expect(total(items, { kind: "fixed", amountYen: 300 })).toBe(770);
});

test("割引後の課税対象額にかかる消費税も1円未満を切り捨てる", () => {
  const items: CartItem[] = [
    { name: "パン", unitPriceYen: 219, quantity: 1, taxRate: "reduced" },
  ];

  // 219 - 10 = 209、税 8% は 16.72 → 16
  expect(total(items, { kind: "fixed", amountYen: 10 })).toBe(225);
});

test("クーポンが小計を超えると税込合計は0円になる", () => {
  const items = [{ name: "あめ", unitPriceYen: 100, quantity: 5 }];

  expect(total(items, { kind: "fixed", amountYen: 1000 })).toBe(0);
});

test("おかしなクーポンを渡すと税込合計の計算もエラーになる", () => {
  const items = [{ name: "あめ", unitPriceYen: 100, quantity: 1 }];

  expect(() => total(items, { kind: "percent", ratePercent: 0 }))
    .toThrow("定率クーポンは1から100までの整数にしてください");
});

test("クーポンを渡さないときは割引の確認を通らず、これまでどおり計算する", () => {
  // 単価が小数でもクーポンなしならエラーにしない（クーポン追加前と同じ動き）
  const items = [{ name: "量り売り", unitPriceYen: 99.5, quantity: 1 }];

  expect(total(items)).toBe(108.5);
});

test("クーポンに null を渡すとクーポンなしと同じに計算する", () => {
  const items = [{ name: "本", unitPriceYen: 1000, quantity: 1 }];

  expect(total(items, null)).toBe(total(items));
});

test("標準税率の商品には10%、軽減税率の商品には8%をかける", () => {
  const items: CartItem[] = [
    { name: "りんご", unitPriceYen: 120, quantity: 2, taxRate: "reduced" },
    { name: "洗剤", unitPriceYen: 300, quantity: 1, taxRate: "standard" },
  ];

  // 標準 300 → 税 30、軽減 240 → 税 19.2 → 19
  expect(total(items)).toBe(589);
});

test("税率を省略した商品は標準税率になる", () => {
  const items: CartItem[] = [
    { name: "洗剤", unitPriceYen: 300, quantity: 1 },
    { name: "パン", unitPriceYen: 200, quantity: 1, taxRate: "reduced" },
  ];

  // 標準 300 → 30、軽減 200 → 16
  expect(total(items)).toBe(546);
});

test("消費税の1円未満は税率ごとに1回切り捨てる", () => {
  const items: CartItem[] = [
    { name: "ノート", unitPriceYen: 55, quantity: 1 },
    { name: "ペン", unitPriceYen: 56, quantity: 1 },
    { name: "パン", unitPriceYen: 56, quantity: 2, taxRate: "reduced" },
  ];

  // 標準 111 → 11.1 → 11、軽減 112 → 8.96 → 8、税は 19
  // 全体で 1 回なら 20.06 → 20、商品ごとなら 5 + 5 + 4 + 4 = 18
  expect(total(items)).toBe(242);
});

test("税率が混ざったかごでは割引額を税率ごとの小計の比で按分する", () => {
  const items: CartItem[] = [
    { name: "本", unitPriceYen: 1000, quantity: 1 },
    { name: "米", unitPriceYen: 1000, quantity: 1, taxRate: "reduced" },
  ];

  // 150 円ずつ引いて 850 + 850、税 85 + 68
  // 標準から先に引くと 1850、軽減から先に引くと 1856
  expect(total(items, { kind: "fixed", amountYen: 300 })).toBe(1853);
});

test("按分した軽減側の1円未満は切り捨て、残りを標準側から引く", () => {
  const items: CartItem[] = [
    { name: "本", unitPriceYen: 500, quantity: 1 },
    { name: "米", unitPriceYen: 300, quantity: 1, taxRate: "reduced" },
  ];

  // 軽減側 37.5 → 37、標準側 63 → 437 と 263、税 43 + 21
  // 軽減側を切り上げて 38 にすると 438 と 262、税 43 + 20 で 763 になる
  expect(total(items, { kind: "fixed", amountYen: 100 })).toBe(764);
});

test("税率が混ざったかごでも定率クーポンは小計全体に率をかける", () => {
  const items: CartItem[] = [
    { name: "本", unitPriceYen: 1000, quantity: 1 },
    { name: "米", unitPriceYen: 1000, quantity: 1, taxRate: "reduced" },
  ];

  // 2000 の 10% で 200 円引き、100 円ずつ → 900 + 900、税 90 + 72
  expect(total(items, { kind: "percent", ratePercent: 10 })).toBe(1962);
});

test("税率の区分が型の外の値なら税込合計の計算はエラーになる", () => {
  const item: CartItem = { name: "本", unitPriceYen: 1000, quantity: 1 };
  Reflect.set(item, "taxRate", "zero");

  expect(() => total([item])).toThrow("税率の区分は standard か reduced にしてください");
});

test("クーポンを使うとき税率ごとの小計が整数でなければエラーになる", () => {
  const items: CartItem[] = [
    { name: "量り売り", unitPriceYen: 99.5, quantity: 1 },
    { name: "量り売りの豆", unitPriceYen: 0.5, quantity: 1, taxRate: "reduced" },
  ];

  expect(() => total(items, { kind: "fixed", amountYen: 100 }))
    .toThrow("クーポンを使うときは税率ごとの小計を0円以上の整数にしてください");
});

const SINGLE_RATE_CASES: { taxRate: TaxRate; ratePercent: number }[] = [
  { taxRate: "standard", ratePercent: 10 },
  { taxRate: "reduced", ratePercent: 8 },
];

test.each(SINGLE_RATE_CASES)("全商品が $taxRate なら、小計から割引を引いて $ratePercent% を1回かけた額になる", ({ taxRate, ratePercent }) => {
  const PRICES_YEN = [0, 1, 99, 120, 199, 219, 1000];
  const coupons: (Coupon | undefined)[] = [
    undefined,
    ...[1, 300, 1000].map((amountYen): Coupon => ({ kind: "fixed", amountYen })),
    ...[1, 10, 43, 100].map((ratePercent): Coupon => ({ kind: "percent", ratePercent })),
  ];
  const carts = PRICES_YEN.flatMap((first) =>
    PRICES_YEN.map((second): CartItem[] => [
      { name: "a", unitPriceYen: first, quantity: 1, taxRate },
      { name: "b", unitPriceYen: second, quantity: 3, taxRate },
    ]),
  );

  const checked = carts.flatMap((items) =>
    coupons.map((coupon) => {
      const subtotalYen = subtotal(items);
      const taxableYen = coupon ? subtotalYen - discountYen(subtotalYen, coupon) : subtotalYen;
      expect(total(items, coupon)).toBe(taxableYen + taxYen(taxableYen, ratePercent));
      return true;
    }),
  );
  expect(checked).toHaveLength(PRICES_YEN.length ** 2 * coupons.length);
});

test("おかしな商品が複数あるときは、税率に関係なくかごの先頭に近い商品のエラーになる", () => {
  const items: CartItem[] = [
    { name: "米", unitPriceYen: 1000, quantity: 0, taxRate: "reduced" },
    { name: "本", unitPriceYen: -1, quantity: 1 },
  ];

  expect(() => total(items)).toThrow(QUANTITY_ERROR);
});
