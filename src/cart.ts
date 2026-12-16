import { type Coupon, discountYen } from "./coupon.js";
import { allocateDiscountYen } from "./discount-allocation.js";
import { assertValidQuantity } from "./quantity.js";
import {
  type TaxRate,
  TAX_RATE_PERCENT,
  TAX_RATES,
  taxRateOf,
  type YenByTaxRate,
  ZERO_YEN_BY_TAX_RATE,
} from "./tax-rate.js";

export type CartItem = {
  name: string;
  unitPriceYen: number;
  quantity: number;
  taxRate?: TaxRate;
};

export function subtotal(items: readonly CartItem[]): number {
  let sum = 0;
  for (const { unitPriceYen, quantity } of items) {
    assertValidQuantity(quantity);
    if (unitPriceYen < 0) {
      throw new Error("単価は0円以上にしてください");
    }
    sum += unitPriceYen * quantity;
  }
  return sum;
}

function subtotalsByTaxRate(items: readonly CartItem[]): YenByTaxRate {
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
      ? ZERO_YEN_BY_TAX_RATE
      : allocateDiscountYen(discountYen(subtotalYen, coupon), subtotalsYen);
  const perRate = TAX_RATES.map((rate) => {
    const taxableYen = subtotalsYen[rate] - discountsYen[rate];
    return { taxableYen, rateTaxYen: taxYen(taxableYen, TAX_RATE_PERCENT[rate]) };
  });
  return (
    sumYen(perRate.map(({ taxableYen }) => taxableYen)) +
    sumYen(perRate.map(({ rateTaxYen }) => rateTaxYen))
  );
}

function sumYen(amountsYen: readonly number[]): number {
  return amountsYen.reduce((sum, amountYen) => sum + amountYen, 0);
}
