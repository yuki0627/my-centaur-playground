import { type YenByTaxRate, ZERO_YEN_BY_TAX_RATE } from "./tax-rate.js";

const isWholeYen = (value: number): boolean => Number.isInteger(value) && value >= 0;

/** 割引額を税率ごとの小計の比で按分する。軽減側は切り捨て、残りは標準側。 */
export function allocateDiscountYen(
  discountYen: number,
  subtotalsYen: YenByTaxRate,
): YenByTaxRate {
  const { standard, reduced } = subtotalsYen;
  if (!isWholeYen(standard) || !isWholeYen(reduced)) {
    throw new Error("クーポンを使うときは税率ごとの小計を0円以上の整数にしてください");
  }
  const subtotalYen = standard + reduced;
  if (!isWholeYen(discountYen) || discountYen > subtotalYen) {
    throw new Error("割引額は0円以上、小計以下の整数にしてください");
  }
  if (subtotalYen === 0) {
    return ZERO_YEN_BY_TAX_RATE;
  }
  const reducedShareYen = Math.floor((discountYen * reduced) / subtotalYen);
  return { standard: discountYen - reducedShareYen, reduced: reducedShareYen };
}
