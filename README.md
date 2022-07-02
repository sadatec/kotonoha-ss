# kotonoha-ss

## 開発方法

```bash
# install dependencies
yarn

# serve with hot reload at localhost:3000
yarn dev
```

## ローカライズのやり方
`locales`の中に翻訳用のjsonファイルが置いてあるのでそこに追記していく。

jsonはネストできるので、`page or component` - `ファイル名` - `文字列のキー`のように構造化している。

### 例：
```json
{
  "page": {
    "index": {
      "title": "シャドーイング音声をサーバーに自動保存します。"
  },
  "component": {
    "about": {
      "title": "Shadowing Saverについて"
    }
  }
}
```

jsonファイルに設定したものは、`{{ $t('文字列のキー') }}`という感じでvueファイルのtemplate内で使用することができる。

より詳しいやり方は以下の記事を参考。

[参考記事](https://zenn.dev/toshinobu/articles/233aa9b1b65115)

## デプロイ方法

nuxt.config.jsを適用する環境向けにコメントアウト修正、その後以下のコマンドを実行。

```bash
# build for production and generate static project
yarn build && yarn generate

```

その後はathena経由でheraにscpでファイルを転送。コマンド例は以下。

```bash
scp -r dist ath:
ssh ath
scp -r -P 6767 dist hera:
ssh hera -p 6767
cp -r dist/* /var/www/gavo/shadowingsaver/dev
```
