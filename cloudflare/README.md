# XガチャのCloudflare移行

このブランチは旧サイトを変更しない。Cloudflare Workers Free に専用の新しい D1 を割り当てる。既存の別ゲームの DB は使わない。Wrangler 4 の自動作成を利用する場合は、初回デプロイ後に DB の ID を固定し、再デプロイ前に同一 DB であることを確認する。

- Build は Node 22.13 以降で `node cloudflare/build.mjs`。テストは `node cloudflare/test.mjs` と `node cloudflare/meter.mjs`。Cloudflare にデプロイするのは worker/cloudflare.mjs のみ。
- 初回は COPY_PHASE=seed で OPEN_GAME を設定しない。定期実行で空の DB を初期化する。cf_move の phase が staging の間はゲームを公開しない。
- 移行元は worker/source.mjs を専用の一時ビルドとして使う。確認済みの新サイトのオリジンだけを TRANSFER_ORIGIN に設定する。末尾スラッシュなし。旧サイトの権限・DB・URL は変更しない。ソース側のビルドには新サイト用ファイルを含めない。
- 両環境で COPY_PHASE を seed にして先行コピー。進捗確認は SELECT phase,idx,cursor FROM cf_move。nonce や個人データは出力しない。seeded になったら両 DB の内容・利用枠と残量を確認する。
- 最終同期は別途切替日時を決めてから実施する。旧側で COPY_PHASE を final にすると POST が停止する。旧側で進行中の処理が終了してから新側も final にし、checked になるまで待つ。失敗時は新側を閉じたまま旧側を seed に戻し、再同期する前に移行先を再準備する。
- checked 後に全テーブルと主要機能を確認してから新側 OPEN_GAME=yes で開放。旧側は引き継ぎ専用として残し、コピー用エンドポイントを停止する。移行完了前に旧サイトや DB を削除しない。
- 端末データは元のブラウザで新サイトから「旧サイトから引き継ぐ」を選択。送信先を確認し、旧画面で許可。サーバー上のカードを照合してから新画面で確定。セーブ JSON を GitHub やチャットに貼らない。
