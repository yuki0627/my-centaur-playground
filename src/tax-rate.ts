export type TaxRate = "standard" | "reduced";

export const TAX_RATES: readonly TaxRate[] = ["standard", "reduced"];

export const TAX_RATE_PERCENT: Readonly<Record<TaxRate, number>> = {
  standard: 10,
  reduced: 8,
};

export type YenByTaxRate = Readonly<Record<TaxRate, number>>;

export const ZERO_YEN_BY_TAX_RATE: YenByTaxRate = { standard: 0, reduced: 0 };

const isTaxRate = (value: unknown): value is TaxRate =>
  TAX_RATES.some((rate) => rate === value);

/** 商品の税率区分。省略は標準。 */
export function taxRateOf(value: unknown): TaxRate {
  if (value === undefined) {
    return "standard";
  }
  if (!isTaxRate(value)) {
    throw new Error("税率の区分は standard か reduced にしてください");
  }
  return value;
}
