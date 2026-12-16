export type Coupon =
  | { kind: "fixed"; amountYen: number }
  | { kind: "percent"; ratePercent: number };

/** 小計に対する割引額。割引は小計を超えない。 */
export function discountYen(subtotalYen: number, coupon: Coupon): number {
  if (!Number.isInteger(subtotalYen) || subtotalYen < 0) {
    throw new Error("小計は0円以上の整数にしてください");
  }
  return Math.min(rawDiscountYen(subtotalYen, coupon), subtotalYen);
}

function rawDiscountYen(subtotalYen: number, coupon: Coupon): number {
  if (coupon.kind === "fixed") {
    if (!Number.isInteger(coupon.amountYen) || coupon.amountYen < 1) {
      throw new Error("定額クーポンは1円以上の整数にしてください");
    }
    return coupon.amountYen;
  }
  if (coupon.kind !== "percent") {
    throw new Error("クーポンの種類は fixed か percent にしてください");
  }
  const { ratePercent } = coupon;
  // 整数に限るのは、小数の率だと浮動小数の誤差で切り捨てが1円ずれうるため
  if (!Number.isInteger(ratePercent) || ratePercent < 1 || ratePercent > 100) {
    throw new Error("定率クーポンは1から100までの整数にしてください");
  }
  return Math.floor((subtotalYen * ratePercent) / 100);
}
