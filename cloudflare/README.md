# Xガチャ Cloudflare Free
本番は https://x-gacha.songxiaxingda62.workers.dev/ 。旧サイトには転送と本人の端末からの引き継ぎ画面を残している。旧DBは保管。定期実行と自動デプロイは使わない。Workers の DB バインディングは x-gacha-saves。既存のデータベースを再作成しない。

本番ビルドは node cloudflare/build.mjs 。worker/cloudflare.mjs が出力され、cloudflare/release.js は公開したコードの控え。node cloudflare/meter.mjs はローカルのテスト用DBだけを使う。端末引き継ぎは元のブラウザで新サイトを開き「旧サイトから引き継ぐ」を選び、旧画面で許可し、新画面で枚数を確認する。セーブや認証情報を公開しない。

移行テスト専用の XG_STAGE=copy node cloudflare/build.mjs と node cloudflare/test.mjs は隔離した環境で行う。コピー用コードは本番にデプロイしない。テスト後は本番ビルドをやり直す。
