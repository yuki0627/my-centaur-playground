export const MAX_QUANTITY = 99;

const MIN_QUANTITY = 1;

/** 商品1行の数量。1から MAX_QUANTITY までの整数でなければ例外。 */
export function assertValidQuantity(quantity: number): void {
  if (!Number.isInteger(quantity) || quantity < MIN_QUANTITY || quantity > MAX_QUANTITY) {
    throw new Error(`数量は${MIN_QUANTITY}から${MAX_QUANTITY}までの整数にしてください`);
  }
}
