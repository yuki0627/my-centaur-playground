# 割引クーポン（定額・定率）を足す

Issue: #1

## 問題

`total(items, ratePercent)` は小計と消費税だけを計算していて、割引を入れる仕組みがない。

## 決めたこと（Phase 2 の回答）

- 割引は消費税の前にかける：小計 − 割引額 = 課税対象額、税込合計 = 課税対象額 + 税。
- 定率の割引額に 1 円未満が出たら切り捨てる。
- 割引額が小計を超えたら小計で止める（課税対象額は 0 円、差額は返さない）。
- 1 つのかごに使えるクーポンは 1 枚まで。

## 作り方

1. `src/coupon.ts` を新しく作る。
   - 型 `Coupon = { kind: "fixed"; amountYen: number } | { kind: "percent"; ratePercent: number }`
   - 純粋関数 `discountYen(subtotalYen: number, coupon: Coupon): number`
     - 定額：`min(amountYen, subtotalYen)`
     - 定率：`min(floor(subtotalYen × ratePercent / 100), subtotalYen)`
     - 例外：定額が 1 以上の整数でない／定率が 1〜100 の範囲外か数でない（NaN など）
2. `src/cart.ts` の `total` に省略できる 3 つ目の引数 `coupon?: Coupon` を足す。
   課税対象額 = 小計 − `discountYen(小計, coupon)` に税をかける。
   `coupon` を渡さないときは割引額 0 として計算し、いまと同じ結果を返す。
3. `src/index.ts` から `discountYen` と `Coupon` 型を公開する。
4. README に使い方を一行足し、「やってみる題材 1」が済んだことがわかるようにする。

## 対象外

最低購入金額などの利用条件、有効期限、クーポンコードの照合、複数クーポンの併用。

## 確認方法

- `test/coupon.test.ts`：`discountYen` を単体で確かめる。
  - 通常：定額、定率、端数の切り捨て（199 円の 10% → 19 円）
  - 境界：割引額が小計と同じ・超える、小計 0 円、定率 100%、定率 1%
  - おかしな値：定額 0・負・小数・NaN、定率 0・101・負・NaN
- `test/cart.test.ts`：`total` に足す結合テスト。
  - 定額・定率それぞれで「税の前に割引」になること（小計 199 円・10% 引き・税率 10% → 198 円。税の後に割引だと 197 円になり見分けられる）
  - 割引が小計を超えると合計 0 円
- クーポンなしの既存テストは変えずにそのまま通ること。
- `npm run lint` → `npm run typecheck` → `npm test`
- 足した判断を 1 つずつ壊して、テストが赤くなることを確かめる（`/mutation-check`）。
