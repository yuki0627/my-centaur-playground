import { type Coupon, discountYen } from "./coupon.js";

export type CartItem = {
  name: string;
  unitPriceYen: number;
  quantity: number;
};

export function subtotal(items: readonly CartItem[]): number {
  let sum = 0;
  for (const { unitPriceYen, quantity } of items) {
    if (quantity <= 0) {
      throw new Error("数量は0より大きくしてください");
    }
    if (unitPriceYen < 0) {
      throw new Error("単価は0円以上にしてください");
    }
    sum += unitPriceYen * quantity;
  }
  return sum;
}

export function taxYen(subtotalYen: number, ratePercent: number): number {
  return Math.floor((subtotalYen * ratePercent) / 100);
}

/** 税込合計。クーポンは消費税の前に小計から引く。null はクーポンなしと同じ。 */
export function total(
  items: readonly CartItem[],
  ratePercent: number,
  coupon?: Coupon | null,
): number {
  const subtotalYen = subtotal(items);
  const taxableYen =
    coupon == null ? subtotalYen : subtotalYen - discountYen(subtotalYen, coupon);
  return taxableYen + taxYen(taxableYen, ratePercent);
}
