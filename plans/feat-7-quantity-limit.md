# 商品の数量に上限（99）を足し、整数に限る

Issue: #7

## 問題

`subtotal` は数量が 0 より大きいことしか確かめていない。とても大きな数量（`1e9`）も小数（`1.5`）も通る。小数の数量は小計を小数にし、クーポンを使ったときに限って「税率ごとの小計が整数でない」という別のエラーで初めて表に出る。

## 決めたこと（Phase 2 の回答）

- 上限の値：99
- かける単位：1行ごと（`CartItem` 1つの `quantity`）
- 超えたとき：例外を投げる
- 整数に限る：限る

## 作り方

1. `src/quantity.ts`：上限の定数 `MAX_QUANTITY` と、純粋関数 `assertValidQuantity(quantity: number): void` を置く。
   - 1 以上 `MAX_QUANTITY` 以下の整数でなければ `数量は1から99までの整数にしてください` を投げる。文言の数字は定数から組み立てる。
2. `src/cart.ts`：`subtotal` の `quantity <= 0` の確認を `assertValidQuantity` の呼び出しに置き換える。
   - 確認の順番は今と同じにする：行ごとに数量 → 単価。
3. `src/index.ts` からは何も足さない（上限を外から読む要望はまだない）。
4. README の説明と「やってみる題材 3」を更新する。

## 対象外

在庫との連動、商品ごとの上限、同じ商品の行を合わせた上限、かご全体の上限、上限に丸めること。

## 確認方法

- `test/quantity.test.ts`：1、99 は通る。0、100、負の数、1.5、`NaN`、`Infinity` は例外。
- `test/cart.test.ts`：数量 0・負の数のテストを新しい文言に書き換え、上限を超える行・小数の行が `subtotal` と `total` で例外になることを足す。
- `npm run lint` → `npm run typecheck` → `npm test`
- 足した判断を 1 つずつ壊して、テストが赤くなることを確かめる（`/mutation-check`）。
