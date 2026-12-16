# centaur-playground

AI コーディングエージェントの練習台です。壊れても大丈夫です。
買い物かごの小計、消費税、税込合計を計算します。
割引クーポン（定額・定率）を 1 枚使えます。割引は消費税の前に小計から引きます。

```ts
total(items, 10, { kind: "fixed", amountYen: 300 }); // 300 円引き
total(items, 10, { kind: "percent", ratePercent: 10 }); // 10% 引き（1 円未満は切り捨て）
```

```sh
npm run lint
npm run typecheck
npm test
```

## やってみる題材

1. ~~割引クーポンを足す~~（済み）
2. 税率を商品ごとに変えられるようにする
3. 数量の上限を足す
