import { type Coupon, discountYen } from "./coupon.js";
import { allocateDiscountYen } from "./discount-allocation.js";
import {
  type TaxRate,
  TAX_RATE_PERCENT,
  TAX_RATES,
  taxRateOf,
  type YenByTaxRate,
} from "./tax-rate.js";

export type CartItem = {
  name: string;
  unitPriceYen: number;
  quantity: number;
  taxRate?: TaxRate;
};

const NO_DISCOUNT: YenByTaxRate = { standard: 0, reduced: 0 };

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

export function subtotalsByTaxRate(items: readonly CartItem[]): YenByTaxRate {
  const rates = items.map((item) => taxRateOf(item.taxRate));
  const subtotalOf = (rate: TaxRate): number =>
    subtotal(items.filter((_, index) => rates[index] === rate));
  return { standard: subtotalOf("standard"), reduced: subtotalOf("reduced") };
}

export function taxYen(subtotalYen: number, ratePercent: number): number {
  return Math.floor((subtotalYen * ratePercent) / 100);
}

/**
 * 税込合計。クーポンは消費税の前に小計から引き、税率ごとの小計の比で按分する。
 * 消費税の端数は税率ごとに1回切り捨てる。null はクーポンなしと同じ。
 */
export function total(items: readonly CartItem[], coupon?: Coupon | null): number {
  const subtotalYen = subtotal(items);
  const subtotalsYen = subtotalsByTaxRate(items);
  const discountsYen =
    coupon == null
      ? NO_DISCOUNT
      : allocateDiscountYen(discountYen(subtotalYen, coupon), subtotalsYen);
  const taxablesYen = TAX_RATES.map((rate) => subtotalsYen[rate] - discountsYen[rate]);
  const taxesYen = TAX_RATES.map((rate, index) =>
    taxYen(taxablesYen[index], TAX_RATE_PERCENT[rate]),
  );
  return sumYen(taxablesYen) + sumYen(taxesYen);
}

function sumYen(amountsYen: readonly number[]): number {
  return amountsYen.reduce((sum, amountYen) => sum + amountYen, 0);
}
