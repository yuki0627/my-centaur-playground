# 商品ごとに税率（標準 10%・軽減 8%）を選べるようにする

Issue: #4

## 問題

`total(items, ratePercent, coupon?)` はかご全体に一つの税率をかける。軽減税率の商品と標準税率の商品が同じかごに入ると正しく計算できない。

## 決めたこと（Phase 2 の回答）

- 指定の仕方：区分を持たせ引数を削る。`CartItem` に `taxRate?: "standard" | "reduced"`（省略は標準）、率は定数、`total(items, coupon?)`。
- 端数処理：税率ごとに 1 回切り捨てる。
- 割引の振り分け：税率ごとの小計の比で按分。軽減側を切り捨て、残りを標準側に回す。

## 作り方

1. `src/tax-rate.ts`：型 `TaxRate`、率の定数 `TAX_RATE_PERCENT`、区分を読む `taxRateOf(value: unknown): TaxRate`（`undefined` は標準、型の外の値は例外）。
2. `src/discount-allocation.ts`：純粋関数 `allocateDiscountYen(discountYen, subtotalsYen)`。
   - 軽減側 = `floor(割引額 × 軽減の小計 / 小計)`、標準側 = 割引額 − 軽減側。小計 0 円なら両方 0。
   - 税率ごとの小計が 0 以上の整数でないとき、割引額が 0〜小計の整数でないときは例外。
3. `src/cart.ts`：`subtotalsByTaxRate(items)` を足し、`total(items, coupon?)` を税率ごとの課税対象額と税の合計にする。
   - 入力の確認の順番は今と同じにする：まず `subtotal(items)`、次に `discountYen(小計, coupon)`、その後で按分。
4. `src/index.ts` から `TaxRate` 型と `CartItem` 型を公開する（README の例のように変数に入れたかごへ型を付けるため）。
5. README の使い方と「やってみる題材 2」を更新する。

## 対象外

税率ごとの内訳を返す関数、10%・8% 以外の率、税込価格からの割り戻し、税率が変わる日付への対応。

## 確認方法

- `test/tax-rate.test.ts`、`test/discount-allocation.test.ts`：純粋関数を通常・境界・おかしな値で確かめる。
- `test/cart.test.ts`：税率が混ざったかご、税率ごとの切り捨て（全体で 1 回とは結果が違う例）、按分（標準から先・軽減から先とは結果が違う例）。
- 全商品が標準税率のとき、`main` の `total(items, 10, coupon)` と新しい `total(items, coupon)` が値もエラーも一致することを、生成した入力で確かめる（`/refactor-safely`）。
- `npm run lint` → `npm run typecheck` → `npm test`
- 足した判断を 1 つずつ壊して、テストが赤くなることを確かめる（`/mutation-check`）。
